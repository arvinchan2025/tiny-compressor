/**
 * Small, dependency-free file-type checks shared by the PDF and video tools.
 */

export interface NamedFile {
  name: string;
  type: string;
}

export function isPdfFile(file: NamedFile): boolean {
  return (
    file.type.toLowerCase() === 'application/pdf' ||
    /\.pdf$/i.test(file.name)
  );
}

export function isVideoFile(file: NamedFile): boolean {
  return (
    file.type.toLowerCase().startsWith('video/') ||
    /\.(mp4|webm|mov|avi|mkv|m4v|ogv)$/i.test(file.name)
  );
}
