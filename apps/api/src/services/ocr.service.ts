import { createWorker, createScheduler } from 'tesseract.js';
import fs from 'fs';
import path from 'path';
import * as pdfjsLib from 'pdfjs-dist/legacy/build/pdf.js';
import { createCanvas } from 'canvas';
import sharp from 'sharp';

// Configure PDF.js to work in Node.js environment
if (typeof pdfjsLib.GlobalWorkerOptions !== 'undefined') {
  pdfjsLib.GlobalWorkerOptions.workerSrc = require.resolve('pdfjs-dist/legacy/build/pdf.worker.js');
}

export interface BoundingBox {
  x: number;
  y: number;
  width: number;
  height: number;
  text: string;
  confidence: number;
}

export interface PageResult {
  pageNumber: number;
  text: string;
  confidence: number;
  imageUrl: string;
  boundingBoxes: BoundingBox[];
}

export interface OCRResult {
  text: string;
  confidence: number;
  pages?: PageResult[];
  totalPages?: number;
}

export class OCRService {
  private static worker: Awaited<ReturnType<typeof createWorker>> | null = null;
  private static scheduler: Awaited<ReturnType<typeof createScheduler>> | null = null;

  private static async getWorker() {
    if (!this.worker) {
      this.worker = await createWorker('eng', 1, {
        logger: (m) => {
          if (m.status === 'recognizing text') {
            console.log(`OCR Progress: ${Math.round(m.progress * 100)}%`);
          }
        },
      });
    }
    return this.worker;
  }

  private static async preprocessImage(imagePath: string): Promise<string> {
    try {
      // Generate output path - if already ends with .png, add _processed
      let outputPath: string;
      if (imagePath.match(/\.(jpg|jpeg|png|gif|webp)$/i)) {
        outputPath = imagePath.replace(/\.(jpg|jpeg|png|gif|webp)$/i, '_processed.png');
      } else {
        outputPath = imagePath + '_processed.png';
      }
      
      await sharp(imagePath)
        .grayscale()
        .normalize()
        .sharpen()
        .threshold(128)
        .toFile(outputPath);
      
      return outputPath;
    } catch (error) {
      console.error('Error preprocessing image:', error);
      return imagePath;
    }
  }

  static async processImage(filePath: string): Promise<OCRResult> {
    try {
      const processedPath = await this.preprocessImage(filePath);
      const worker = await this.getWorker();
      
      const {
        data: { text, confidence, words },
      } = await worker.recognize(processedPath);

      const boundingBoxes: BoundingBox[] = words.map((word) => ({
        x: word.bbox.x0,
        y: word.bbox.y0,
        width: word.bbox.x1 - word.bbox.x0,
        height: word.bbox.y1 - word.bbox.y0,
        text: word.text,
        confidence: word.confidence / 100,
      }));

      // Clean up processed image if different from original
      if (processedPath !== filePath && fs.existsSync(processedPath)) {
        fs.unlinkSync(processedPath);
      }

      return {
        text: text.trim(),
        confidence: confidence / 100,
        pages: [{
          pageNumber: 1,
          text: text.trim(),
          confidence: confidence / 100,
          imageUrl: filePath,
          boundingBoxes,
        }],
        totalPages: 1,
      };
    } catch (error) {
      console.error('Error processing image:', error);
      throw new Error('Failed to process image with OCR');
    }
  }

  static async getPageCount(filePath: string): Promise<number> {
    try {
      const dataBuffer = fs.readFileSync(filePath);
      const uint8Array = new Uint8Array(dataBuffer);
      const loadingTask = pdfjsLib.getDocument({ data: uint8Array });
      const pdfDocument = await loadingTask.promise;
      return pdfDocument.numPages;
    } catch (error) {
      console.error('Error getting page count:', error);
      throw new Error('Failed to get page count');
    }
  }

  static async processPDF(
    filePath: string,
    processAllPages: boolean = false,
    specificPages?: number[]
  ): Promise<OCRResult> {
    try {
      // Load PDF using pdfjs-dist (pure JavaScript, no system dependencies)
      const dataBuffer = fs.readFileSync(filePath);
      // Convert Buffer to Uint8Array for PDF.js
      const uint8Array = new Uint8Array(dataBuffer);
      const loadingTask = pdfjsLib.getDocument({ data: uint8Array });
      const pdfDocument = await loadingTask.promise;
      
      const numPages = pdfDocument.numPages;
      
      // Determine which pages to process
      let pagesToProcess: number[];
      if (specificPages && specificPages.length > 0) {
        // Process only specified pages
        pagesToProcess = specificPages.filter(p => p >= 1 && p <= numPages).sort((a, b) => a - b);
      } else if (processAllPages) {
        // Process all pages
        pagesToProcess = Array.from({ length: numPages }, (_, i) => i + 1);
      } else {
        // Default: first 5 pages
        pagesToProcess = Array.from({ length: Math.min(numPages, 5) }, (_, i) => i + 1);
      }
      
      console.log(`Processing ${pagesToProcess.length} pages (${pagesToProcess.join(', ')}) of ${numPages} total pages...`);
      
      const uploadDir = process.env.UPLOAD_DIR || './uploads';
      const pdfFileName = path.basename(filePath, path.extname(filePath));
      const outputDir = path.join(uploadDir, `${pdfFileName}_pages`);
      
      if (!fs.existsSync(outputDir)) {
        fs.mkdirSync(outputDir, { recursive: true });
      }

      const pages: PageResult[] = [];
      let allText = '';
      let totalConfidence = 0;

      const worker = await this.getWorker();

      for (const pageNum of pagesToProcess) {
        try {
          console.log(`Processing page ${pageNum}...`);
          
          // Get page
          const page = await pdfDocument.getPage(pageNum);
          
          // Set scale for higher quality (300 DPI equivalent)
          const scale = 2.5;
          const viewport = page.getViewport({ scale });
          
          // Create canvas
          const canvas = createCanvas(viewport.width, viewport.height);
          const context = canvas.getContext('2d');
          
          // Render PDF page to canvas
          await page.render({
            canvasContext: context as any,
            viewport: viewport,
          }).promise;
          
          // Save canvas as PNG
          const imageFileName = `page_${pageNum}.png`;
          const imagePath = path.join(outputDir, imageFileName);
          const buffer = canvas.toBuffer('image/png');
          fs.writeFileSync(imagePath, buffer);
          
          // Preprocess the image
          const processedPath = await this.preprocessImage(imagePath);
          
          // Perform OCR
          const {
            data: { text, confidence, words },
          } = await worker.recognize(processedPath);

          const boundingBoxes: BoundingBox[] = words.map((word) => ({
            x: word.bbox.x0,
            y: word.bbox.y0,
            width: word.bbox.x1 - word.bbox.x0,
            height: word.bbox.y1 - word.bbox.y0,
            text: word.text,
            confidence: word.confidence / 100,
          }));

          pages.push({
            pageNumber: pageNum,
            text: text.trim(),
            confidence: confidence / 100,
            imageUrl: imagePath.replace(/\\/g, '/'),
            boundingBoxes,
          });

          allText += text.trim() + '\n\n';
          totalConfidence += confidence;

          // Clean up processed image
          if (processedPath !== imagePath && fs.existsSync(processedPath)) {
            fs.unlinkSync(processedPath);
          }
        } catch (pageError) {
          console.error(`Error processing page ${pageNum}:`, pageError);
        }
      }

      return {
        text: allText.trim(),
        confidence: totalConfidence / pagesToProcess.length / 100,
        pages,
        totalPages: numPages,
      };
    } catch (error) {
      console.error('Error processing PDF:', error);
      if (error instanceof Error) {
        throw new Error(`Failed to process PDF: ${error.message}`);
      }
      throw new Error('Failed to process PDF');
    }
  }

  static async processFile(
    filePath: string,
    fileType: string,
    processAllPages: boolean = false,
    specificPages?: number[]
  ): Promise<OCRResult> {
    if (fileType === 'application/pdf') {
      return this.processPDF(filePath, processAllPages, specificPages);
    } else if (fileType.startsWith('image/')) {
      return this.processImage(filePath);
    } else {
      throw new Error('Unsupported file type');
    }
  }

  static async cleanup() {
    if (this.worker) {
      await this.worker.terminate();
      this.worker = null;
    }
    if (this.scheduler) {
      await this.scheduler.terminate();
      this.scheduler = null;
    }
  }
}
