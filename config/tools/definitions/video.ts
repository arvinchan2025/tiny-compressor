import type { ToolDefinition } from '../types';
import { supportedLocales } from '@/lib/i18n';

export const videoTools: ToolDefinition[] = [
  {
    id: 'compress-video', category: 'video', slug: 'compress-video',
    path: '/compressor/compress-video', operations: ['compression'],
    sourceFormats: ['mp4', 'webm'], status: 'active', indexable: true,
    verification: 'route-verified', translationModule: 'compressors/video',
    locales: [...supportedLocales],
    notes: 'Accepts any browser-decodable video (video/*). sourceFormats lists the containers universally decodable via native <video> + MediaRecorder re-encode (MP4/H.264, WebM/VP8-VP9); other containers (mov/avi/mkv) work only when the user-agent codecs support them.',
  },
];
