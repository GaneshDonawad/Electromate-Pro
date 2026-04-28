// ============================================
// ELECTROMATE AI — File Reading Service
// Supports: PDF, DOCX, Images, Code, Excel, Text
// ============================================

import { AttachedFile, FileType } from '../types';
import { v4 as uuidv4 } from 'uuid';

// ---- Detect file type ----
const detectFileType = (file: File): FileType => {
  const ext = file.name.split('.').pop()?.toLowerCase() || '';
  const mime = file.type;

  if (mime === 'application/pdf' || ext === 'pdf') return 'pdf';
  if (
    mime === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' ||
    ext === 'docx' ||
    ext === 'doc'
  )
    return 'docx';
  if (mime.startsWith('image/')) return 'image';
  if (
    ['js', 'ts', 'tsx', 'jsx', 'py', 'cpp', 'c', 'h', 'ino', 'java', 'html', 'css', 'json'].includes(ext)
  )
    return 'code';
  if (['xlsx', 'xls', 'csv'].includes(ext)) return 'excel';
  if (['txt', 'md', 'log'].includes(ext)) return 'text';
  return 'unknown';
};

// ---- Read PDF ----
const readPDF = async (file: File): Promise<string> => {
  try {
    const pdfjsLib = await import('pdfjs-dist');
    pdfjsLib.GlobalWorkerOptions.workerSrc = `https://cdnjs.cloudflare.com/ajax/libs/pdf.js/${pdfjsLib.version}/pdf.worker.min.js`;

    const arrayBuffer = await file.arrayBuffer();
    const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;
    let text = '';

    for (let i = 1; i <= pdf.numPages; i++) {
      const page = await pdf.getPage(i);
      const content = await page.getTextContent();
      const pageText = content.items
        .map((item: Record<string, unknown>) => item.str as string)
        .join(' ');
      text += `\n[Page ${i}]\n${pageText}`;
    }

    return text.trim() || 'Could not extract text from PDF';
  } catch (error) {
    console.error('PDF read error:', error);
    return 'Error reading PDF file. The file may be encrypted or corrupted.';
  }
};

// ---- Read DOCX ----
const readDOCX = async (file: File): Promise<string> => {
  try {
    const mammoth = await import('mammoth');
    const arrayBuffer = await file.arrayBuffer();
    const result = await mammoth.extractRawText({ arrayBuffer });
    return result.value || 'Could not extract text from DOCX';
  } catch (error) {
    console.error('DOCX read error:', error);
    return 'Error reading DOCX file.';
  }
};

// ---- Read Image (base64) ----
const readImage = (file: File): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = e => resolve(e.target?.result as string);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
};

// ---- Read Text/Code ----
const readText = (file: File): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = e => resolve(e.target?.result as string);
    reader.onerror = reject;
    reader.readAsText(file);
  });
};

// ---- Read Excel/CSV ----
const readExcel = async (file: File): Promise<string> => {
  try {
    const ext = file.name.split('.').pop()?.toLowerCase();

    if (ext === 'csv') {
      const text = await readText(file);
      // Convert CSV to markdown table
      const lines = text.split('\n').filter(l => l.trim());
      if (lines.length === 0) return 'Empty CSV file';

      const headers = lines[0].split(',');
      let table = '| ' + headers.join(' | ') + ' |\n';
      table += '| ' + headers.map(() => '---').join(' | ') + ' |\n';

      lines.slice(1, 50).forEach(line => {
        const cells = line.split(',');
        table += '| ' + cells.join(' | ') + ' |\n';
      });

      if (lines.length > 51) {
        table += `\n*... and ${lines.length - 51} more rows*`;
      }

      return table;
    }

    return await readText(file);
  } catch (_error) {
    return 'Error reading Excel file. Please convert to CSV for best results.';
  }
};

// ---- Main Process File Function ----
export const processFile = async (file: File): Promise<AttachedFile> => {
  const fileType = detectFileType(file);
  let content = '';
  let preview: string | undefined;

  const maxSize = 10 * 1024 * 1024; // 10MB limit
  if (file.size > maxSize) {
    return {
      id: uuidv4(),
      name: file.name,
      type: fileType,
      size: file.size,
      content: 'File too large (max 10MB). Please use a smaller file.',
      mimeType: file.type,
    };
  }

  switch (fileType) {
    case 'pdf':
      content = await readPDF(file);
      break;
    case 'docx':
      content = await readDOCX(file);
      break;
    case 'image':
      preview = await readImage(file);
      content = `[Image file: ${file.name}]`;
      break;
    case 'code':
    case 'text':
      content = await readText(file);
      break;
    case 'excel':
      content = await readExcel(file);
      break;
    default:
      content = await readText(file).catch(
        () => 'Cannot read this file type directly.'
      );
  }

  return {
    id: uuidv4(),
    name: file.name,
    type: fileType,
    size: file.size,
    content: content.slice(0, 50000), // Limit content to 50k chars
    preview,
    mimeType: file.type,
  };
};

// ---- Format file size ----
export const formatFileSize = (bytes: number): string => {
  if (bytes < 1024) return bytes + ' B';
  if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
  return (bytes / 1024 / 1024).toFixed(1) + ' MB';
};

// ---- Get file icon ----
export const getFileIcon = (type: FileType): string => {
  const icons: Record<FileType, string> = {
    pdf: '📄',
    docx: '📝',
    image: '🖼️',
    code: '💻',
    excel: '📊',
    text: '📃',
    unknown: '📎',
  };
  return icons[type];
};

// ---- Accepted file types for input ----
export const ACCEPTED_FILE_TYPES =
  '.pdf,.doc,.docx,.txt,.md,.jpg,.jpeg,.png,.gif,.webp,.py,.js,.ts,.cpp,.c,.h,.ino,.java,.html,.css,.json,.csv,.xlsx,.xls,.log';