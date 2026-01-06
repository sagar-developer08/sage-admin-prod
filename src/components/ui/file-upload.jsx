'use client';

import { useState, useRef, useCallback } from 'react';
import { Button } from './button';
import { Label } from './label';
import { X, Upload, Image as ImageIcon, Video, File } from 'lucide-react';

export function FileUpload({
  label,
  accept,
  value,
  onChange,
  onRemove,
  maxSize = 50 * 1024 * 1024, // 50MB default
  className = '',
  previewClassName = '',
  fieldName = 'file',
  disabled = false,
  type = 'image', // 'image', 'video', or 'any'
}) {
  const [isDragging, setIsDragging] = useState(false);
  const [preview, setPreview] = useState(value || null);
  const [error, setError] = useState(null);
  const fileInputRef = useRef(null);

  const validateFile = (file) => {
    setError(null);

    // Check file size
    if (file.size > maxSize) {
      setError(`File size exceeds ${(maxSize / (1024 * 1024)).toFixed(0)}MB`);
      return false;
    }

    // Check file type
    if (accept) {
      const acceptedTypes = accept.split(',').map(t => t.trim());
      const fileType = file.type || '';
      const fileName = file.name.toLowerCase();
      
      const isAccepted = acceptedTypes.some(accepted => {
        if (accepted.startsWith('.')) {
          return fileName.endsWith(accepted.toLowerCase());
        }
        if (accepted.includes('/*')) {
          const baseType = accepted.split('/')[0];
          return fileType.startsWith(baseType);
        }
        return fileType === accepted || fileName.endsWith(accepted.replace('*', ''));
      });

      if (!isAccepted) {
        setError(`File type not supported. Accepted: ${accept}`);
        return false;
      }
    }

    return true;
  };

  const handleFile = useCallback((file) => {
    if (!validateFile(file)) {
      return;
    }

    // Create preview
    const reader = new FileReader();
    reader.onloadend = () => {
      setPreview(reader.result);
    };

    if (type === 'image' || file.type.startsWith('image/')) {
      reader.readAsDataURL(file);
    } else if (type === 'video' || file.type.startsWith('video/')) {
      const video = document.createElement('video');
      video.preload = 'metadata';
      video.onloadedmetadata = () => {
        window.URL.revokeObjectURL(video.src);
        setPreview(URL.createObjectURL(file));
      };
      video.src = URL.createObjectURL(file);
    } else {
      setPreview(null);
    }

    onChange(file);
  }, [accept, maxSize, onChange, type]);

  const handleDragOver = useCallback((e) => {
    e.preventDefault();
    e.stopPropagation();
    if (!disabled) {
      setIsDragging(true);
    }
  }, [disabled]);

  const handleDragLeave = useCallback((e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  }, []);

  const handleDrop = useCallback((e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);

    if (disabled) return;

    const files = Array.from(e.dataTransfer.files);
    if (files.length > 0) {
      handleFile(files[0]);
    }
  }, [disabled, handleFile]);

  const handleFileInput = useCallback((e) => {
    const files = Array.from(e.target.files);
    if (files.length > 0) {
      handleFile(files[0]);
    }
  }, [handleFile]);

  const handleRemove = useCallback(() => {
    setPreview(null);
    setError(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
    if (onRemove) {
      onRemove();
    } else {
      onChange(null);
    }
  }, [onChange, onRemove]);

  const getIcon = () => {
    if (type === 'video') return <Video className="h-8 w-8" />;
    if (type === 'image') return <ImageIcon className="h-8 w-8" />;
    return <File className="h-8 w-8" />;
  };

  const getAcceptString = () => {
    if (accept) return accept;
    if (type === 'image') return 'image/*';
    if (type === 'video') return 'video/*';
    return '*/*';
  };

  return (
    <div className={`space-y-2 ${className}`}>
      {label && <Label>{label}</Label>}
      
      <div
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        className={`
          relative border-2 border-dashed rounded-lg p-4 transition-colors
          ${isDragging ? 'border-primary bg-primary/5' : 'border-gray-300 dark:border-gray-700'}
          ${disabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer hover:border-primary/50'}
          ${preview ? 'p-2' : ''}
        `}
        onClick={() => !disabled && !preview && fileInputRef.current?.click()}
      >
        <input
          ref={fileInputRef}
          type="file"
          accept={getAcceptString()}
          onChange={handleFileInput}
          className="hidden"
          disabled={disabled}
          name={fieldName}
        />

        {preview ? (
          <div className="relative group">
            {type === 'video' || (typeof preview === 'string' && preview.startsWith('blob:') && preview.includes('video')) ? (
              <video
                src={preview}
                controls
                className={`w-full h-auto rounded ${previewClassName}`}
                style={{ maxHeight: '400px' }}
              />
            ) : (
              <img
                src={preview}
                alt="Preview"
                className={`w-full h-auto rounded object-cover ${previewClassName}`}
                style={{ maxHeight: '400px' }}
              />
            )}
            {!disabled && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  handleRemove();
                }}
                className="absolute top-2 right-2 bg-red-500 text-white rounded-full p-1.5 opacity-0 group-hover:opacity-100 transition-opacity hover:bg-red-600"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center space-y-4 text-center">
            {getIcon()}
            <div className="space-y-1">
              <p className="text-sm font-medium">
                {isDragging ? 'Drop file here' : 'Drag and drop or click to upload'}
              </p>
              <p className="text-xs text-gray-500 dark:text-gray-400">
                {accept ? `Accepted: ${accept}` : type === 'image' ? 'Images only' : type === 'video' ? 'Videos only' : 'Any file'}
                {maxSize && ` (Max ${(maxSize / (1024 * 1024)).toFixed(0)}MB)`}
              </p>
            </div>
            {!disabled && (
              <Button type="button" variant="outline" size="sm">
                <Upload className="h-4 w-4 mr-2" />
                Select File
              </Button>
            )}
          </div>
        )}
      </div>

      {error && (
        <p className="text-sm text-red-500">{error}</p>
      )}

      {value && typeof value === 'string' && value.startsWith('http') && (
        <div className="text-xs text-gray-500 dark:text-gray-400">
          Current: {value}
        </div>
      )}
    </div>
  );
}

