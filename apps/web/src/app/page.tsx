'use client';

import { useState, useRef, useEffect } from 'react';
import axios from 'axios';

interface BoundingBox {
  x: number;
  y: number;
  width: number;
  height: number;
  text: string;
  confidence: number;
}

interface PageResult {
  pageNumber: number;
  text: string;
  confidence: number;
  imageUrl: string;
  boundingBoxes: BoundingBox[];
}

interface OCRResult {
  id: string;
  filename: string;
  text: string;
  confidence: number;
  totalPages?: number;
  pages?: PageResult[];
  createdAt: string;
}

export default function Home() {
  const [file, setFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<OCRResult | null>(null);
  const [error, setError] = useState<string>('');
  const [history, setHistory] = useState<OCRResult[]>([]);
  const [selectedPage, setSelectedPage] = useState<number>(0);
  const [showAllPages, setShowAllPages] = useState(false);
  const [processAllPages, setProcessAllPages] = useState(false);
  const [highlightText, setHighlightText] = useState(true);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  
  // Page selection states
  const [pageCount, setPageCount] = useState<number | null>(null);
  const [selectedPages, setSelectedPages] = useState<number[]>([]);
  const [tempFilePath, setTempFilePath] = useState<string | null>(null);

  const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000';

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (selectedFile) {
      const validTypes = ['image/jpeg', 'image/png', 'image/gif', 'image/webp', 'application/pdf'];
      if (!validTypes.includes(selectedFile.type)) {
        setError('Please select a valid image (JPEG, PNG, GIF, WEBP) or PDF file');
        return;
      }
      setFile(selectedFile);
      setError('');
      setResult(null);
      setPageCount(null);
      setSelectedPages([]);
      setTempFilePath(null);
      
      // Get page count for PDFs
      if (selectedFile.type === 'application/pdf') {
        await getPageCount(selectedFile);
      }
    }
  };

  const getPageCount = async (pdfFile: File) => {
    try {
      const formData = new FormData();
      formData.append('file', pdfFile);
      
      const response = await axios.post(`${API_URL}/api/ocr/page-count`, formData);
      setPageCount(response.data.pageCount);
      setTempFilePath(response.data.filePath);
    } catch (err) {
      console.error('Failed to get page count:', err);
    }
  };

  const togglePageSelection = (pageNum: number) => {
    setSelectedPages(prev => {
      if (prev.includes(pageNum)) {
        return prev.filter(p => p !== pageNum);
      } else {
        return [...prev, pageNum].sort((a, b) => a - b);
      }
    });
  };

  const selectAllPages = () => {
    if (pageCount) {
      setSelectedPages(Array.from({ length: pageCount }, (_, i) => i + 1));
    }
  };

  const clearPageSelection = () => {
    setSelectedPages([]);
  };

  const handleUpload = async () => {
    if (!file) {
      setError('Please select a file first');
      return;
    }

    setLoading(true);
    setError('');
    setResult(null);

    const formData = new FormData();
    formData.append('file', file);
    
    // If specific pages are selected, use them
    if (selectedPages.length > 0) {
      formData.append('specificPages', JSON.stringify(selectedPages));
    } else {
      formData.append('processAllPages', processAllPages.toString());
    }

    try {
      const response = await axios.post(`${API_URL}/api/ocr/upload`, formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });

      setResult(response.data);
      setSelectedPage(0);
      fetchHistory();
    } catch (err: any) {
      setError(err.response?.data?.error || 'Failed to process file. Please try again.');
      console.error('Upload error:', err);
    } finally {
      setLoading(false);
    }
  };

  const fetchHistory = async () => {
    try {
      const response = await axios.get(`${API_URL}/api/ocr/history`);
      setHistory(response.data);
    } catch (err) {
      console.error('Failed to fetch history:', err);
    }
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    alert('Text copied to clipboard!');
  };

  const drawBoundingBoxes = (page: PageResult) => {
    const canvas = canvasRef.current;
    if (!canvas || !highlightText) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const img = new Image();
    img.crossOrigin = 'anonymous';
    
    const imageUrl = page.imageUrl.replace(/\\/g, '/');
    const filename = imageUrl.split('/').pop() || '';
    img.src = `${API_URL}/api/ocr/page-image/${encodeURIComponent(filename)}`;

    img.onload = () => {
      canvas.width = img.width;
      canvas.height = img.height;
      ctx.drawImage(img, 0, 0);

      if (page.boundingBoxes && page.boundingBoxes.length > 0) {
        page.boundingBoxes.forEach((box) => {
          const opacity = Math.max(0.2, box.confidence);
          ctx.strokeStyle = `rgba(0, 255, 0, ${opacity})`;
          ctx.lineWidth = 3;
          ctx.strokeRect(box.x, box.y, box.width, box.height);
          
          ctx.fillStyle = `rgba(0, 255, 0, ${opacity * 0.2})`;
          ctx.fillRect(box.x, box.y, box.width, box.height);
        });
      }
    };

    img.onerror = () => {
      console.error('Failed to load image');
    };
  };

  useEffect(() => {
    if (result?.pages && result.pages.length > 0 && highlightText) {
      const currentPage = result.pages[selectedPage];
      if (currentPage) {
        drawBoundingBoxes(currentPage);
      }
    }
  }, [result, selectedPage, highlightText]);

  const currentPage = result?.pages?.[selectedPage];
  const isPDF = file?.type === 'application/pdf';

  return (
    <main className="container mx-auto px-4 py-8 max-w-7xl">
      <div className="text-center mb-8">
        <h1 className="text-4xl font-bold text-gray-800 mb-2">OCR Text Extractor</h1>
        <p className="text-gray-600">Upload images or PDFs to extract text with enhanced accuracy</p>
      </div>

      <div className="bg-white rounded-lg shadow-md p-6 mb-8">
        <div className="mb-4">
          <label
            htmlFor="file-upload"
            className="block text-sm font-medium text-gray-700 mb-2"
          >
            Select File
          </label>
          <input
            id="file-upload"
            type="file"
            accept="image/*,application/pdf"
            onChange={handleFileChange}
            className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-md file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"
          />
          {file && (
            <p className="mt-2 text-sm text-gray-600">
              Selected: {file.name} ({(file.size / 1024).toFixed(2)} KB)
            </p>
          )}
        </div>

        {isPDF && (
          <>
            {pageCount && (
              <div className="mb-4 p-4 bg-green-50 rounded-md">
                <div className="flex items-center justify-between mb-3">
                  <span className="text-sm font-medium text-gray-700">
                    📄 PDF has {pageCount} page{pageCount !== 1 ? 's' : ''}
                  </span>
                  <div className="flex gap-2">
                    <button
                      onClick={selectAllPages}
                      className="text-xs px-3 py-1 bg-blue-500 text-white rounded hover:bg-blue-600"
                      type="button"
                    >
                      Select All
                    </button>
                    <button
                      onClick={clearPageSelection}
                      className="text-xs px-3 py-1 bg-gray-500 text-white rounded hover:bg-gray-600"
                      type="button"
                    >
                      Clear
                    </button>
                  </div>
                </div>
                
                <p className="text-xs text-gray-600 mb-2">
                  Select specific pages to process:
                </p>
                
                <div className="flex flex-wrap gap-2 max-h-40 overflow-y-auto">
                  {Array.from({ length: pageCount }, (_, i) => i + 1).map((pageNum) => (
                    <button
                      key={pageNum}
                      onClick={() => togglePageSelection(pageNum)}
                      className={`px-3 py-1 text-sm rounded border transition-colors ${
                        selectedPages.includes(pageNum)
                          ? 'bg-blue-500 text-white border-blue-600'
                          : 'bg-white text-gray-700 border-gray-300 hover:bg-gray-50'
                      }`}
                      type="button"
                    >
                      {pageNum}
                    </button>
                  ))}
                </div>
                
                {selectedPages.length > 0 && (
                  <p className="text-xs text-gray-600 mt-2">
                    Selected: {selectedPages.length} page{selectedPages.length !== 1 ? 's' : ''} ({selectedPages.join(', ')})
                  </p>
                )}
              </div>
            )}
            
            <div className="mb-4 p-4 bg-blue-50 rounded-md">
              <label className="flex items-center space-x-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={processAllPages}
                  onChange={(e) => setProcessAllPages(e.target.checked)}
                  disabled={selectedPages.length > 0}
                  className="w-4 h-4 text-blue-600 disabled:opacity-50"
                />
                <span className="text-sm text-gray-700">
                  Process all pages (slower, default: first 5 pages)
                </span>
              </label>
              <p className="text-xs text-gray-500 mt-1 ml-6">
                For scanned PDFs, each page will be converted to an image and processed with OCR
              </p>
            </div>
          </>
        )}

        {error && (
          <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-md text-red-700 text-sm">
            {error}
          </div>
        )}

        <button
          onClick={handleUpload}
          disabled={!file || loading}
          className="w-full bg-blue-600 text-white py-3 px-4 rounded-md hover:bg-blue-700 disabled:bg-gray-300 disabled:cursor-not-allowed font-medium transition-colors"
        >
          {loading ? 'Processing... (this may take a minute for PDFs)' : 'Extract Text'}
        </button>
      </div>

      {result && (
        <div className="bg-white rounded-lg shadow-md p-6 mb-8">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-2xl font-semibold text-gray-800">Extracted Text</h2>
            <div className="flex gap-2">
              <button
                onClick={() => setHighlightText(!highlightText)}
                className="bg-gray-100 hover:bg-gray-200 text-gray-700 py-2 px-4 rounded-md text-sm font-medium transition-colors"
              >
                {highlightText ? '🔆 Highlighting On' : '⚪ Highlighting Off'}
              </button>
              <button
                onClick={() => copyToClipboard(result.text)}
                className="bg-gray-100 hover:bg-gray-200 text-gray-700 py-2 px-4 rounded-md text-sm font-medium transition-colors"
              >
                📋 Copy Text
              </button>
            </div>
          </div>

          <div className="mb-4 flex justify-between items-center">
            <div className="flex gap-4 text-sm text-gray-600">
              <span>Confidence: {(result.confidence * 100).toFixed(1)}%</span>
              {result.totalPages && result.totalPages > 1 && (
                <span>Pages: {result.totalPages}</span>
              )}
            </div>
          </div>

          {result.pages && result.pages.length > 0 && (
            <>
              {result.pages.length > 1 && (
                <div className="mb-4 flex gap-2 items-center flex-wrap">
                  <span className="text-sm font-medium text-gray-700">Pages:</span>
                  {result.pages.map((page, idx) => (
                    <button
                      key={idx}
                      onClick={() => setSelectedPage(idx)}
                      className={`px-3 py-1 rounded text-sm font-medium transition-colors ${
                        selectedPage === idx
                          ? 'bg-blue-600 text-white'
                          : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                      }`}
                    >
                      {page.pageNumber}
                    </button>
                  ))}
                  <button
                    onClick={() => setShowAllPages(!showAllPages)}
                    className="ml-2 px-3 py-1 rounded text-sm font-medium bg-green-100 text-green-700 hover:bg-green-200 transition-colors"
                  >
                    {showAllPages ? 'Show Selected' : 'Show All'}
                  </button>
                </div>
              )}

              {!showAllPages && currentPage && (
                <div className="mb-6 border border-gray-200 rounded-lg overflow-hidden">
                  <div className="bg-gray-50 px-4 py-2 border-b border-gray-200">
                    <h3 className="font-medium text-gray-700">
                      Page {currentPage.pageNumber} - Confidence: {(currentPage.confidence * 100).toFixed(1)}%
                    </h3>
                  </div>
                  <div className="p-4 bg-white">
                    <div className="mb-4 max-w-full overflow-auto">
                      <canvas
                        ref={canvasRef}
                        className="max-w-full h-auto border border-gray-300 rounded"
                      />
                    </div>
                    <div className="bg-gray-50 border border-gray-200 rounded-md p-4 max-h-64 overflow-y-auto">
                      <pre className="whitespace-pre-wrap text-sm text-gray-800 font-mono">
                        {currentPage.text || 'No text detected'}
                      </pre>
                    </div>
                  </div>
                </div>
              )}

              {showAllPages && (
                <div className="space-y-4 mb-6">
                  {result.pages.map((page, idx) => (
                    <div key={idx} className="border border-gray-200 rounded-lg overflow-hidden">
                      <div className="bg-gray-50 px-4 py-2 border-b border-gray-200">
                        <h3 className="font-medium text-gray-700">
                          Page {page.pageNumber} - Confidence: {(page.confidence * 100).toFixed(1)}%
                        </h3>
                      </div>
                      <div className="p-4 bg-white">
                        <div className="bg-gray-50 border border-gray-200 rounded-md p-4 max-h-48 overflow-y-auto">
                          <pre className="whitespace-pre-wrap text-sm text-gray-800 font-mono">
                            {page.text || 'No text detected'}
                          </pre>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </>
          )}

          {(!result.pages || result.pages.length === 0) && (
            <div className="bg-gray-50 border border-gray-200 rounded-md p-4 max-h-96 overflow-y-auto">
              <pre className="whitespace-pre-wrap text-sm text-gray-800 font-mono">
                {result.text || 'No text detected'}
              </pre>
            </div>
          )}
        </div>
      )}

      {history.length > 0 && (
        <div className="bg-white rounded-lg shadow-md p-6">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-2xl font-semibold text-gray-800">Recent History</h2>
            <button
              onClick={fetchHistory}
              className="text-blue-600 hover:text-blue-700 text-sm font-medium"
            >
              Refresh
            </button>
          </div>

          <div className="space-y-4">
            {history.map((item) => (
              <div
                key={item.id}
                className="border border-gray-200 rounded-md p-4 hover:bg-gray-50 transition-colors"
              >
                <div className="flex justify-between items-start mb-2">
                  <h3 className="font-medium text-gray-800">{item.filename}</h3>
                  <span className="text-xs text-gray-500">
                    {new Date(item.createdAt).toLocaleString()}
                  </span>
                </div>
                <p className="text-sm text-gray-600 line-clamp-2">{item.text}</p>
                <div className="mt-2 flex justify-between items-center">
                  <span className="text-xs text-gray-500">
                    Confidence: {(item.confidence * 100).toFixed(1)}%
                  </span>
                  <button
                    onClick={() => copyToClipboard(item.text)}
                    className="text-blue-600 hover:text-blue-700 text-xs font-medium"
                  >
                    Copy
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </main>
  );
}
