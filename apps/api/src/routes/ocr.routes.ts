import { Router, Request, Response } from 'express';
import multer from 'multer';
import path from 'path';
import fs from 'fs';
import { OCRService } from '../services/ocr.service';
import { db } from '../db';
import { ocrResults } from '../db/schema';
import { desc } from 'drizzle-orm';
import crypto from 'crypto';

const router = Router();

// Configure multer for file uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const uploadDir = process.env.UPLOAD_DIR || './uploads';
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true });
    }
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
    cb(null, file.fieldname + '-' + uniqueSuffix + path.extname(file.originalname));
  },
});

const upload = multer({
  storage,
  limits: {
    fileSize: 10 * 1024 * 1024, // 10MB limit
  },
  fileFilter: (req, file, cb) => {
    const allowedTypes = ['image/jpeg', 'image/png', 'image/gif', 'image/webp', 'application/pdf'];
    if (allowedTypes.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error('Invalid file type. Only images and PDFs are allowed.'));
    }
  },
});

// Get page count for PDF
router.post('/page-count', upload.single('file'), async (req: Request, res: Response) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No file uploaded' });
    }

    const { path: filePath, mimetype } = req.file;

    if (mimetype !== 'application/pdf') {
      // For images, return 1 page
      // Clean up uploaded file
      fs.unlinkSync(filePath);
      return res.json({ pageCount: 1, filePath: null });
    }

    const pageCount = await OCRService.getPageCount(filePath);
    
    res.json({ pageCount, filePath });
  } catch (error: any) {
    console.error('Page count error:', error);
    // Clean up file on error
    if (req.file) {
      fs.unlinkSync(req.file.path);
    }
    res.status(500).json({ error: error.message || 'Failed to get page count' });
  }
});

// Upload and process file
router.post('/upload', upload.single('file'), async (req: Request, res: Response) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No file uploaded' });
    }

    const { path: filePath, originalname, mimetype, size } = req.file;
    const processAllPages = req.body.processAllPages === 'true';
    const specificPages = req.body.specificPages ? JSON.parse(req.body.specificPages) : undefined;

    // Process file with OCR
    const ocrResult = await OCRService.processFile(filePath, mimetype, processAllPages, specificPages);

    // Save result to database
    const id = crypto.randomUUID();
    const result = await db.insert(ocrResults).values({
      id,
      filename: originalname,
      originalPath: filePath,
      text: ocrResult.text,
      confidence: ocrResult.confidence,
      fileType: mimetype,
      fileSize: size,
      totalPages: ocrResult.totalPages || 1,
      pagesData: ocrResult.pages ? JSON.stringify(ocrResult.pages) : null,
    }).returning();

    res.json({
      id: result[0].id,
      filename: result[0].filename,
      text: result[0].text,
      confidence: result[0].confidence,
      totalPages: result[0].totalPages,
      pages: ocrResult.pages,
      createdAt: result[0].createdAt,
    });
  } catch (error: any) {
    console.error('Upload error:', error);
    res.status(500).json({ error: error.message || 'Failed to process file' });
  }
});

// Get OCR history
router.get('/history', async (req: Request, res: Response) => {
  try {
    const limit = parseInt(req.query.limit as string) || 10;
    const results = await db
      .select({
        id: ocrResults.id,
        filename: ocrResults.filename,
        text: ocrResults.text,
        confidence: ocrResults.confidence,
        createdAt: ocrResults.createdAt,
      })
      .from(ocrResults)
      .orderBy(desc(ocrResults.createdAt))
      .limit(limit);

    res.json(results);
  } catch (error: any) {
    console.error('History error:', error);
    res.status(500).json({ error: 'Failed to fetch history' });
  }
});

// Get single OCR result by ID
router.get('/:id', async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const results = await db
      .select()
      .from(ocrResults)
      .where(({ id: resultId }) => resultId === id)
      .limit(1);

    if (results.length === 0) {
      return res.status(404).json({ error: 'OCR result not found' });
    }

    const result = results[0];
    const response: any = {
      ...result,
      pages: result.pagesData ? JSON.parse(result.pagesData) : null,
    };

    res.json(response);
  } catch (error: any) {
    console.error('Get OCR result error:', error);
    res.status(500).json({ error: 'Failed to fetch OCR result' });
  }
});

// Serve page images
router.get('/page-image/:filename', async (req: Request, res: Response) => {
  try {
    const { filename } = req.params;
    const uploadDir = process.env.UPLOAD_DIR || './uploads';
    
    // Decode the filename and construct the full path
    const decodedFilename = decodeURIComponent(filename);
    const imagePath = path.join(uploadDir, decodedFilename);
    
    // Security check: ensure the path is within uploads directory
    const resolvedPath = path.resolve(imagePath);
    const resolvedUploadDir = path.resolve(uploadDir);
    
    if (!resolvedPath.startsWith(resolvedUploadDir)) {
      return res.status(403).json({ error: 'Access denied' });
    }
    
    if (!fs.existsSync(imagePath)) {
      return res.status(404).json({ error: 'Image not found' });
    }
    
    res.sendFile(resolvedPath);
  } catch (error: any) {
    console.error('Serve image error:', error);
    res.status(500).json({ error: 'Failed to serve image' });
  }
});

export default router;
