import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'OCR App - Extract Text from Images and PDFs',
  description: 'Upload images or PDFs and extract text using OCR technology',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-gray-50">{children}</body>
    </html>
  );
}
