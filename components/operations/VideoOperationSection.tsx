'use client';
import StandardContainer from "@/components/ui/StandardContainer";
import React from "react";
import dynamic from "next/dynamic";
import LoadingSpinner from "@/components/ui/LoadingSpinner";

const VideoCompressor = dynamic(
  () => import('@/components/compressor/VideoCompressor/VideoCompressor'),
  {
    ssr: false,
    loading: () => (
      <div className="card-glass p-12">
        <LoadingSpinner/>
      </div>
    )
  }
);

export function VideoOperationSection(props: any) {
  return (
    <div className="py-8">
      <StandardContainer variant="content" size="xl" center>
        <div className="mx-auto max-w-5xl">
          <VideoCompressor
            {...props}
            onCompressionComplete={(results: any) => {
              // 更新压缩结果
              // if (onDownloadAll) {
              //   onDownloadAll();
              // }
            }}
            onError={(error: string) => {
              console.error('Compression error:', error);
            }}
          />
        </div>
      </StandardContainer>
    </div>
  )
}