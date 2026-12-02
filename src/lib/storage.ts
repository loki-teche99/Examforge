import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import { promisify } from 'util';

export const ALLOWED_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/svg+xml'];
export const ALLOWED_DOCUMENT_TYPES = ['application/pdf'];
export const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5MB

export interface StorageService {
  uploadFile(file: File | Buffer, filename?: string, mimeType?: string): Promise<string>;
  getFileUrl(path: string): string;
  deleteFile(path: string): Promise<void>;
}

export interface FileUploadOptions {
  allowedTypes?: string[];
  maxSize?: number;
}

export function validateFileUpload(
  file: File,
  options?: FileUploadOptions
): { isValid: boolean; error?: string } {
  const allowedTypes = options?.allowedTypes || [...ALLOWED_IMAGE_TYPES, ...ALLOWED_DOCUMENT_TYPES];
  const maxSize = options?.maxSize || MAX_FILE_SIZE;

  if (!allowedTypes.includes(file.type)) {
    return { isValid: false, error: `File type ${file.type} is not allowed.` };
  }

  if (file.size > maxSize) {
    return {
      isValid: false,
      error: `File size exceeds the limit of ${maxSize / (1024 * 1024)}MB.`,
    };
  }

  return { isValid: true };
}

export function generateSafeFilename(originalName: string): string {
  const ext = path.extname(originalName);
  const base = path
    .basename(originalName, ext)
    .replace(/[^a-zA-Z0-9]/g, '_')
    .toLowerCase();
  const uuid = crypto.randomUUID().slice(0, 8);
  return `${base}_${uuid}${ext}`;
}

class LocalStorageProvider implements StorageService {
  private uploadDir = path.join(process.cwd(), 'public', 'uploads');

  constructor() {
    if (!fs.existsSync(this.uploadDir)) {
      fs.mkdirSync(this.uploadDir, { recursive: true });
    }
  }

  async uploadFile(file: File | Buffer, filename?: string, mimeType?: string): Promise<string> {
    const safeName = filename || `upload_${crypto.randomUUID().slice(0, 8)}.bin`;
    const filePath = path.join(this.uploadDir, safeName);

    let buffer: Buffer;
    if (Buffer.isBuffer(file)) {
      buffer = file;
    } else {
      const arrayBuffer = await file.arrayBuffer();
      buffer = Buffer.from(arrayBuffer);
    }

    await promisify(fs.writeFile)(filePath, buffer);
    return `/uploads/${safeName}`;
  }

  getFileUrl(filePath: string): string {
    return filePath.startsWith('/') ? filePath : `/${filePath}`;
  }

  async deleteFile(filePath: string): Promise<void> {
    const relativePath = filePath.replace(/^\/uploads\//, '');
    const absolutePath = path.join(this.uploadDir, relativePath);

    if (fs.existsSync(absolutePath)) {
      await promisify(fs.unlink)(absolutePath);
    }
  }
}

export function getStorageService(): StorageService {
  return new LocalStorageProvider();
}
