import { Capacitor, registerPlugin } from '@capacitor/core';
import { Directory, Filesystem } from '@capacitor/filesystem';
import { Share } from '@capacitor/share';

interface TailorPrintPlugin {
  printPdf(options: { fileName: string; base64Data: string }): Promise<{ started: boolean }>;
}

const TailorPrint = registerPlugin<TailorPrintPlugin>('TailorPrint');

function uint8ToBase64(bytes: Uint8Array): string {
  let binary = '';
  const chunkSize = 0x8000;
  for (let i = 0; i < bytes.length; i += chunkSize) {
    const chunk = bytes.subarray(i, i + chunkSize);
    binary += String.fromCharCode(...chunk);
  }
  return btoa(binary);
}

export function isNativeAndroid(): boolean {
  return Capacitor.isNativePlatform();
}

/**
 * Exports a binary file (e.g., PDF) using Android scoped Documents storage via Capacitor Filesystem
 * on native devices, or browser download fallback on Web/PWA.
 */
export async function exportBinaryFile(params: {
  fileName: string;
  bytes: Uint8Array;
  mimeType: string;
}): Promise<{ exportedLocation: string }> {
  const { fileName, bytes, mimeType } = params;

  if (Capacitor.isNativePlatform()) {
    const base64Data = uint8ToBase64(bytes);
    const relativePath = `TailorMate/${fileName}`;
    await Filesystem.writeFile({
      path: relativePath,
      data: base64Data,
      directory: Directory.Documents,
      recursive: true,
    });
    const uriRes = await Filesystem.getUri({
      path: relativePath,
      directory: Directory.Documents,
    });
    return { exportedLocation: uriRes.uri };
  }

  const blob = new Blob([bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength) as ArrayBuffer], {
    type: mimeType,
  });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = fileName;
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  setTimeout(() => URL.revokeObjectURL(url), 4000);
  return { exportedLocation: `Downloads/${fileName}` };
}

/**
 * Shares a PDF file via Android native Share sheet or Web Share API (falling back to export).
 */
export async function shareBinaryFile(params: {
  fileName: string;
  title: string;
  text: string;
  bytes: Uint8Array;
  mimeType: string;
}): Promise<'shared' | 'exported'> {
  const { fileName, title, text, bytes, mimeType } = params;

  if (Capacitor.isNativePlatform()) {
    const base64Data = uint8ToBase64(bytes);
    const cachePath = `share_${fileName}`;
    await Filesystem.writeFile({
      path: cachePath,
      data: base64Data,
      directory: Directory.Cache,
      recursive: true,
    });
    const { uri } = await Filesystem.getUri({
      path: cachePath,
      directory: Directory.Cache,
    });
    await Share.share({
      title,
      text,
      url: uri,
      dialogTitle: title,
    });
    return 'shared';
  }

  const blob = new Blob([bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength) as ArrayBuffer], {
    type: mimeType,
  });
  const file = new File([blob], fileName, { type: mimeType });
  if (typeof navigator !== 'undefined' && typeof navigator.canShare === 'function' && navigator.canShare({ files: [file] })) {
    await navigator.share({
      title,
      text,
      files: [file],
    });
    return 'shared';
  }

  await exportBinaryFile({ fileName, bytes, mimeType });
  return 'exported';
}

export async function exportTextBackupFile(fileName: string, content: string): Promise<string> {
  const encoder = new TextEncoder();
  const bytes = encoder.encode(content);
  const res = await exportBinaryFile({
    fileName,
    bytes,
    mimeType: 'application/json',
  });
  return res.exportedLocation;
}

/**
 * Opens Android PrintManager with exact generated PDF bytes on native devices,
 * or triggers browser A4 print sheet on Web/PWA.
 */
export async function printPdfBytes(params: {
  fileName: string;
  bytes: Uint8Array;
}): Promise<'native' | 'browser'> {
  if (Capacitor.isNativePlatform()) {
    const base64Data = uint8ToBase64(params.bytes);
    await TailorPrint.printPdf({
      fileName: params.fileName,
      base64Data,
    });
    return 'native';
  }
  if (typeof window !== 'undefined' && typeof window.print === 'function') {
    window.print();
  }
  return 'browser';
}
