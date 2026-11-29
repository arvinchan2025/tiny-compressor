import UploadArea from '@/components/shared/UploadArea';

interface Props {
  format: string;
  t: any;
  acceptTypes?: any;
  onFileSelect: (file: File) => void | Promise<void>;
  /** Override the shared 50 MB copy when the tool enforces a different limit. */
  subtitle?: string;
}

export default function CompressorUpload({ format, t, onFileSelect, acceptTypes, subtitle }: Props) {
  const displayFormat = format.toUpperCase();

  return (
    <div className="card-glass p-8" data-state="empty">
      <UploadArea
        title={t('operation.upload.title', { format: displayFormat })}
        subtitle={subtitle ?? t('operation.upload.subtitle', { format: displayFormat })}
        buttonText={t('operation.upload.selectFiles', { format: displayFormat })}
        acceptTypes={acceptTypes ?? `image/${format}`}
        onFileSelect={onFileSelect}
        accentColor="blue"
      />
    </div>
  );
}
