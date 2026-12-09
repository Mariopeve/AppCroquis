// File handling utilities for .croquispr files
// Uses File System Access API when available, with fallback to download/upload

import { CroquisPRFile, validateCroquisPRFile, FILE_EXTENSION, FILE_MIME_TYPE } from '../types/fileFormat';

// File System Access API types (not in default lib)
interface FileSystemHandle {
  kind: 'file' | 'directory';
  name: string;
}

interface FileSystemFileHandle extends FileSystemHandle {
  kind: 'file';
  getFile: () => Promise<File>;
  createWritable: () => Promise<FileSystemWritableFileStream>;
}

interface FileSystemWritableFileStream {
  write(data: Blob | BufferSource | string): Promise<void>;
  close(): Promise<void>;
  abort(): Promise<void>;
}

interface SaveFilePickerOptions {
  suggestedName?: string;
  types?: Array<{
    description: string;
    accept: Record<string, string[]>;
  }>;
}

interface OpenFilePickerOptions {
  types?: Array<{
    description: string;
    accept: Record<string, string[]>;
  }>;
  multiple?: boolean;
}

declare global {
  interface Window {
    showSaveFilePicker?: (options: SaveFilePickerOptions) => Promise<FileSystemFileHandle>;
    showOpenFilePicker?: (options: OpenFilePickerOptions) => Promise<FileSystemFileHandle[]>;
  }
}

export interface FileHandle {
  kind: 'file';
  name: string;
  getFile: () => Promise<File>;
  createWritable: () => Promise<FileSystemWritableFileStream>;
}

export interface SaveResult {
  success: boolean;
  fileHandle?: FileHandle;
  error?: string;
  cancelled?: boolean;
}

export interface LoadResult {
  success: boolean;
  file?: CroquisPRFile;
  error?: string;
  cancelled?: boolean;
}

/**
 * Checks if File System Access API is supported
 */
export function isFileSystemAccessSupported(): boolean {
  return 'showSaveFilePicker' in window && 'showOpenFilePicker' in window;
}

/**
 * Saves a .croquispr file using File System Access API or download fallback
 */
export async function saveCroquisPRFile(
  file: CroquisPRFile,
  existingHandle?: FileHandle
): Promise<SaveResult> {
  const json = JSON.stringify(file, null, 2);
  const blob = new Blob([json], { type: FILE_MIME_TYPE });
  const suggestedName = `${file.title.replace(/[<>:"\/\\|?*]/g, '_') || 'croquis'}${FILE_EXTENSION}`;

  // Try File System Access API first
  if (isFileSystemAccessSupported() && existingHandle) {
    try {
      const writable = await existingHandle.createWritable();
      await writable.write(blob);
      await writable.close();
      return { success: true, fileHandle: existingHandle };
    } catch (error) {
      // Fall through to picker if handle is stale
      console.warn('File handle stale, falling back to picker:', error);
    }
  }

  if (isFileSystemAccessSupported()) {
    try {
      const handle = await window.showSaveFilePicker!({
        suggestedName,
        types: [{
          description: 'CroquisPR files',
          accept: { [FILE_MIME_TYPE]: [FILE_EXTENSION] },
        }],
      });
      const writable = await handle.createWritable();
      await writable.write(blob);
      await writable.close();
      return { success: true, fileHandle: handle as FileHandle };
    } catch (error) {
      if (error instanceof Error && error.name === 'AbortError') {
        return { success: false, cancelled: true };
      }
      console.warn('File System Access API failed, falling back to download:', error);
    }
  }

  // Fallback: trigger download
  downloadBlob(blob, suggestedName);
  return { success: true, error: 'Archivo descargado. El navegador no soporta guardado directo en el archivo original.' };
}

/**
 * Loads a .croquispr file using File System Access API or file input fallback
 */
export async function loadCroquisPRFile(): Promise<LoadResult> {
  // Try File System Access API first
  if (isFileSystemAccessSupported()) {
    try {
      const handles = await window.showOpenFilePicker!({
        types: [{
          description: 'CroquisPR files',
          accept: { [FILE_MIME_TYPE]: [FILE_EXTENSION] },
        }],
        multiple: false,
      });
      const handle = handles[0];
      const file = await handle.getFile();
      const text = await file.text();
      const data = JSON.parse(text);
      const validation = validateCroquisPRFile(data);
      if (!validation.valid) {
        return { success: false, error: validation.error };
      }
      return { success: true, file: validation.file };
    } catch (error) {
      if (error instanceof Error && error.name === 'AbortError') {
        return { success: false, cancelled: true };
      }
      console.warn('File System Access API failed, falling back to file input:', error);
    }
  }

  // Fallback: file input
  return new Promise((resolve) => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = `${FILE_MIME_TYPE},${FILE_EXTENSION}`;
    input.style.display = 'none';
    
    input.onchange = async () => {
      const file = input.files?.[0];
      if (!file) {
        resolve({ success: false, cancelled: true });
        return;
      }
      try {
        const text = await file.text();
        const data = JSON.parse(text);
        const validation = validateCroquisPRFile(data);
        if (!validation.valid) {
          resolve({ success: false, error: validation.error });
          return;
        }
        resolve({ success: true, file: validation.file });
      } catch (error) {
        resolve({ success: false, error: 'Error al leer el archivo: ' + (error instanceof Error ? error.message : 'Formato inválido') });
      }
    };
    
    input.oncancel = () => {
      resolve({ success: false, cancelled: true });
    };
    
    document.body.appendChild(input);
    input.click();
    document.body.removeChild(input);
  });
}

/**
 * Downloads a blob as a file
 */
export function downloadBlob(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

/**
 * Gets a user-friendly message about save capabilities
 */
export function getSaveCapabilityMessage(): string {
  if (isFileSystemAccessSupported()) {
    return 'Se guardará directamente en el archivo seleccionado.';
  }
  return 'El navegador no soporta guardado directo. Se descargará el archivo.';
}