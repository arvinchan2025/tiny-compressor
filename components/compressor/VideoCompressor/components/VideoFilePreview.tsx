'use client';

import { useEffect, useState } from 'react';

interface VideoFilePreviewProps {
  file: File;
}

/** Minimal local preview; the source object URL is revoked on unmount. */
export default function VideoFilePreview({ file }: VideoFilePreviewProps) {
  const [url, setUrl] = useState('');

  useEffect(() => {
    const objectUrl = URL.createObjectURL(file);
    setUrl(objectUrl);
    return () => {
      URL.revokeObjectURL(objectUrl);
      setUrl('');
    };
  }, [file]);

  if (url === '') {
    return null;
  }

  return (
    <div className="overflow-hidden rounded-xl border border-hairline bg-black dark:border-gray-800">
      <video
        src={url}
        controls
        playsInline
        className="max-h-[260px] w-full object-contain"
      />
    </div>
  );
}
