export interface OCRResult {
  id: string;
  filename: string;
  text: string;
  confidence: number;
  createdAt: string;
}

export interface OCRUploadResponse extends OCRResult {}

export interface OCRHistoryResponse extends Array<OCRResult> {}

export interface ErrorResponse {
  error: string;
}

export type FileType = 'image/jpeg' | 'image/png' | 'image/gif' | 'image/webp' | 'application/pdf';
