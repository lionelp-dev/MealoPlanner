import { Typography } from '@/app/components/Typography';
import { ImagePlus, TrashIcon } from 'lucide-react';
import React, { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';

interface ImageUploadProps {
  previewUrl?: string | null;
  value?: File | null;
  onChange: (file: File | null) => void;
  onRemove?: () => void;
  error?: string;
  disabled?: boolean;
  className?: string;
}

export function ImageUploadField({
  previewUrl,
  value,
  onChange,
  onRemove,
  error,
  disabled = false,
  className = '',
}: ImageUploadProps) {
  const { t } = useTranslation();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [isDragOver, setIsDragOver] = useState(false);
  const [isImageRemoved, setIsImageRemoved] = useState(false);

  const handleFileSelect = (file: File | null) => {
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        return;
      }
      if (
        !['image/jpeg', 'image/jpg', 'image/png', 'image/webp'].includes(
          file.type,
        )
      ) {
        return;
      }

      const reader = new FileReader();
      reader.onloadend = () => {
        setPreview(reader.result as string);
      };
      reader.readAsDataURL(file);
      setIsImageRemoved(false);
    } else {
      setPreview(null);
    }
    onChange(file);
  };

  const handleFileInputChange = (
    event: React.ChangeEvent<HTMLInputElement>,
  ) => {
    const file = event.target.files?.[0] || null;
    if (!file) return;

    handleFileSelect(file);
  };

  const handleDrop = (event: React.DragEvent) => {
    event.preventDefault();
    setIsDragOver(false);

    if (disabled) return;

    const file = event.dataTransfer.files?.[0] || null;
    if (!file) return;

    handleFileSelect(file);
  };

  const handleDragOver = (event: React.DragEvent) => {
    event.preventDefault();
    if (!disabled) {
      setIsDragOver(true);
    }
  };

  const handleDragLeave = (event: React.DragEvent) => {
    event.preventDefault();
    setIsDragOver(false);
  };

  const handleRemove = () => {
    setPreview(null);
    setIsImageRemoved(true);
    onChange(null);
    onRemove?.();
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleClick = () => {
    if (!disabled) {
      fileInputRef.current?.click();
    }
  };

  const displayImage =
    preview && !isImageRemoved
      ? preview
      : previewUrl && !isImageRemoved
        ? previewUrl
        : null;

  useEffect(() => {
    if (value) handleFileSelect(value);
  }, [value]);

  return (
    <div className={`z-2 flex w-full min-w-0 flex-col gap-4 ${className}`}>
      <div
        className={`relative flex h-48 w-full min-w-0 cursor-pointer items-center justify-center overflow-hidden rounded-xl border border-dashed bg-base-200/20 text-center transition-colors ${isDragOver ? 'border-primary bg-primary/5' : 'border-base-300'} ${error ? 'border-error' : ''} ${disabled ? 'cursor-not-allowed opacity-50' : 'hover:border-primary hover:bg-primary/5'} `}
        onDrop={handleDrop}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onClick={handleClick}
      >
        <input
          ref={fileInputRef}
          type="file"
          accept="image/jpeg,image/jpg,image/png,image/webp"
          onChange={handleFileInputChange}
          disabled={disabled}
          className="hidden"
        />

        {displayImage && (
          <div className="absolute top-0 right-0 bottom-0 left-0 backdrop-blur-xs">
            <img
              src={displayImage}
              alt="Preview"
              className="h-full w-full rounded-lg object-cover object-center blur-xl"
            />
          </div>
        )}

        {displayImage ? (
          <div className="relative flex h-full max-w-full min-w-0">
            <img
              src={displayImage}
              alt="Preview"
              className="h-full w-full min-w-0 object-cover object-center"
            />
            {!disabled && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  handleRemove();
                }}
                className="btn absolute top-4 right-4 btn-ghost btn-sm"
              >
                <TrashIcon size={20} className="text-error" />
              </button>
            )}
          </div>
        ) : (
          <div className="min-w-0 px-3 py-6">
            <ImagePlus
              className="mx-auto h-11 w-11 text-secondary/70"
              strokeWidth={1.5}
            />
            <div className="mt-3 min-w-0">
              <Typography
                as="p"
                variant="body-sm"
                className="min-w-0 break-words"
              >
                <Typography
                  as="span"
                  variant="body-sm"
                  tone="secondary"
                  weight="medium"
                >
                  {t(
                    'recipes.form.imageUpload.clickToUpload',
                    'Choisir une photo',
                  )}
                </Typography>{' '}
                {t('recipes.form.imageUpload.orDragDrop', 'ou la déposer ici')}
              </Typography>
              <Typography
                as="p"
                variant="body-sm"
                tone="muted"
                className="mt-1 min-w-0 break-words"
              >
                {t(
                  'recipes.form.imageUpload.formats',
                  'PNG, JPG ou WebP · 5 Mo max.',
                )}
              </Typography>
            </div>
          </div>
        )}
      </div>

      {error && (
        <Typography as="p" variant="body-sm" tone="error">
          {error}
        </Typography>
      )}

      {value && (
        <div className="min-w-0 text-xs break-words text-base-content/60">
          {t('recipes.form.imageUpload.selectedFile', 'Fichier sélectionné')}:{' '}
          {value.name} ({(value.size / 1024 / 1024).toFixed(2)} MB)
        </div>
      )}
    </div>
  );
}
