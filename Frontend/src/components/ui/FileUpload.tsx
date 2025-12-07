/**
 * File Upload Component with Drag & Drop, Progress, and Validation
 * Supports multiple file types, image preview, and accessibility features
 */

import React, { forwardRef, useState, useCallback, useRef } from 'react';
import { Upload, X, File, Image, Camera, Loader2, AlertCircle, CheckCircle } from 'lucide-react';

interface FileUploadProps {
  label?: string;
  description?: string;
  accept?: string;
  multiple?: boolean;
  maxFiles?: number;
  maxSizePerFile?: number; // in bytes
  maxTotalSize?: number; // in bytes
  disabled?: boolean;
  required?: boolean;
  value?: File[] | File | null;
  onChange?: (files: File[] | null) => void;
  onError?: (error: string) => void;
  onUploadStart?: (file: File) => void;
  onUploadProgress?: (progress: number, file: File) => void;
  onUploadComplete?: (file: File, response: any) => void;
  onUploadError?: (error: any, file: File) => void;
  className?: string;
  variant?: 'default' | 'compact' | 'detailed';
  showPreview?: boolean;
  previewMaxSize?: { width: number; height: number };
  allowedTypes?: string[];
  customValidation?: (file: File) => string | null;
  uploadEndpoint?: string;
  withProgress?: boolean;
  autoUpload?: boolean;
  disabledStyles?: boolean;
}

interface UploadedFile {
  file: File;
  id: string;
  preview?: string;
  status: 'pending' | 'uploading' | 'success' | 'error';
  progress?: number;
  error?: string;
  response?: any;
}

const FileUpload = forwardRef<HTMLDivElement, FileUploadProps>((props, ref) => {
  const {
    label,
    description,
    accept = '*/*',
    multiple = false,
    maxFiles = 5,
    maxSizePerFile = 10 * 1024 * 1024, // 10MB
    maxTotalSize,
    disabled = false,
    required = false,
    value,
    onChange,
    onError,
    onUploadStart,
    onUploadProgress,
    onUploadComplete,
    onUploadError,
    className = '',
    variant = 'default',
    showPreview = true,
    previewMaxSize = { width: 200, height: 200 },
    allowedTypes,
    customValidation,
    uploadEndpoint,
    withProgress = false,
    autoUpload = false,
    disabledStyles = false,
  } = props;

  const [dragActive, setDragActive] = useState(false);
  const [files, setFiles] = useState<UploadedFile[]>([]);
  const [errors, setErrors] = useState<string[]>([]);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Convert incoming value to our format
  React.useEffect(() => {
    if (value) {
      const fileList = Array.isArray(value) ? value : [value];
      const uploadedFiles: UploadedFile[] = fileList.map((file, index) => ({
        file,
        id: `existing-${index}`,
        status: 'success',
        preview: file.type.startsWith('image/') ? URL.createObjectURL(file) : undefined,
      }));
      setFiles(uploadedFiles);
    }
  }, [value]);

  const validateFile = useCallback((file: File): string | null => {
    // Check file type
    if (allowedTypes && !allowedTypes.includes(file.type)) {
      return `File type ${file.type} is not allowed`;
    }

    // Check individual file size
    if (file.size > maxSizePerFile) {
      return `File ${file.name} is too large. Maximum size is ${formatFileSize(maxSizePerFile)}`;
    }

    // Check total size
    if (maxTotalSize) {
      const currentTotal = files.reduce((sum, f) => sum + f.file.size, 0) + file.size;
      if (currentTotal > maxTotalSize) {
        return `Total file size would exceed ${formatFileSize(maxTotalSize)}`;
      }
    }

    // Check number of files
    if (!multiple && files.length >= 1) {
      return 'Only one file is allowed';
    }
    if (multiple && files.length >= maxFiles) {
      return `Maximum ${maxFiles} files allowed`;
    }

    // Custom validation
    if (customValidation) {
      return customValidation(file);
    }

    return null;
  }, [files, maxSizePerFile, maxTotalSize, maxFiles, multiple, allowedTypes, customValidation]);

  const handleFiles = useCallback((newFiles: FileList | null) => {
    if (!newFiles) return;

    const fileArray = Array.from(newFiles);
    const validFiles: File[] = [];
    const newErrors: string[] = [];

    fileArray.forEach(file => {
      const error = validateFile(file);
      if (error) {
        newErrors.push(error);
      } else {
        validFiles.push(file);
      }
    });

    if (newErrors.length > 0) {
      setErrors(prev => [...prev, ...newErrors]);
      onError?.(newErrors.join(', '));
    }

    if (validFiles.length > 0) {
      const uploadedFiles: UploadedFile[] = validFiles.map(file => ({
        file,
        id: `upload-${Date.now()}-${Math.random()}`,
        status: 'pending',
        preview: file.type.startsWith('image/') ? URL.createObjectURL(file) : undefined,
      }));

      const updatedFiles = multiple 
        ? [...files, ...uploadedFiles]
        : uploadedFiles;

      setFiles(updatedFiles);
      onChange?.(updatedFiles.map(f => f.file));

      // Auto upload if enabled
      if (autoUpload && uploadEndpoint) {
        uploadedFiles.forEach(uploadedFile => {
          uploadFile(uploadedFile);
        });
      }
    }
  }, [files, multiple, validateFile, onChange, onError, autoUpload, uploadEndpoint]);

  const uploadFile = useCallback(async (uploadedFile: UploadedFile) => {
    if (!uploadEndpoint) return;

    try {
      // Update status to uploading
      setFiles(prev => prev.map(f => 
        f.id === uploadedFile.id 
          ? { ...f, status: 'uploading', progress: 0 }
          : f
      ));

      onUploadStart?.(uploadedFile.file);

      const formData = new FormData();
      formData.append('file', uploadedFile.file);

      const xhr = new XMLHttpRequest();

      xhr.upload.addEventListener('progress', (event) => {
        if (event.lengthComputable) {
          const progress = (event.loaded / event.total) * 100;
          setFiles(prev => prev.map(f => 
            f.id === uploadedFile.id 
              ? { ...f, progress }
              : f
          ));
          onUploadProgress?.(progress, uploadedFile.file);
        }
      });

      xhr.addEventListener('load', () => {
        if (xhr.status >= 200 && xhr.status < 300) {
          const response = JSON.parse(xhr.responseText);
          setFiles(prev => prev.map(f => 
            f.id === uploadedFile.id 
              ? { ...f, status: 'success', response }
              : f
          ));
          onUploadComplete?.(uploadedFile.file, response);
        } else {
          throw new Error(`Upload failed with status ${xhr.status}`);
        }
      });

      xhr.addEventListener('error', () => {
        const error = 'Upload failed';
        setFiles(prev => prev.map(f => 
          f.id === uploadedFile.id 
            ? { ...f, status: 'error', error }
            : f
        ));
        onUploadError?.(new Error(error), uploadedFile.file);
      });

      xhr.open('POST', uploadEndpoint);
      xhr.send(formData);
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Upload failed';
      setFiles(prev => prev.map(f => 
        f.id === uploadedFile.id 
          ? { ...f, status: 'error', error: errorMessage }
          : f
      ));
      onUploadError?.(error, uploadedFile.file);
    }
  }, [uploadEndpoint, onUploadStart, onUploadProgress, onUploadComplete, onUploadError]);

  const removeFile = useCallback((fileId: string) => {
    setFiles(prev => {
      const updated = prev.filter(f => f.id !== fileId);
      onChange?.(updated.map(f => f.file));
      
      // Clean up preview URLs to prevent memory leaks
      const removedFile = prev.find(f => f.id === fileId);
      if (removedFile?.preview) {
        URL.revokeObjectURL(removedFile.preview);
      }
      
      return updated;
    });
  }, [onChange]);

  const handleDrag = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
  }, []);

  const handleDragIn = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.dataTransfer?.items && e.dataTransfer.items.length > 0) {
      setDragActive(true);
    }
  }, []);

  const handleDragOut = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
  }, []);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    
    if (disabled) return;
    
    const droppedFiles = e.dataTransfer?.files;
    handleFiles(droppedFiles);
  }, [disabled, handleFiles]);

  const handleInputChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    handleFiles(e.target.files);
  }, [handleFiles]);

  const openFileDialog = useCallback(() => {
    fileInputRef.current?.click();
  }, []);

  const formatFileSize = (bytes: number): string => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const getFileIcon = (file: File) => {
    if (file.type.startsWith('image/')) {
      return <Image className="w-8 h-8 text-blue-500" />;
    }
    return <File className="w-8 h-8 text-gray-500" />;
  };

  const getStatusIcon = (status: UploadedFile['status']) => {
    switch (status) {
      case 'uploading':
        return <Loader2 className="w-4 h-4 text-blue-500 animate-spin" />;
      case 'success':
        return <CheckCircle className="w-4 h-4 text-green-500" />;
      case 'error':
        return <AlertCircle className="w-4 h-4 text-red-500" />;
      default:
        return null;
    }
  };

  if (variant === 'compact') {
    return (
      <div ref={ref} className={className}>
        {label && (
          <label className="block text-sm font-medium text-gray-700 mb-1">
            {label}
            {required && <span className="text-red-500 ml-1">*</span>}
          </label>
        )}
        
        <div
          className={`
            border-2 border-dashed rounded-lg p-4 text-center cursor-pointer transition-colors
            ${dragActive ? 'border-blue-500 bg-blue-50' : 'border-gray-300 hover:border-gray-400'}
            ${disabled ? 'opacity-50 cursor-not-allowed' : ''}
            ${disabledStyles ? '' : 'hover:bg-gray-50'}
          `}
          onDragEnter={handleDragIn}
          onDragLeave={handleDragOut}
          onDragOver={handleDrag}
          onDrop={handleDrop}
          onClick={openFileDialog}
        >
          <input
            ref={fileInputRef}
            type="file"
            accept={accept}
            multiple={multiple}
            onChange={handleInputChange}
            className="hidden"
            disabled={disabled}
          />
          
          <Upload className="w-6 h-6 text-gray-400 mx-auto mb-2" />
          <p className="text-sm text-gray-600">
            {dragActive ? 'Drop files here' : 'Click to upload or drag and drop'}
          </p>
        </div>
      </div>
    );
  }

  return (
    <div ref={ref} className={className}>
      {/* Label and Description */}
      {(label || description) && (
        <div className="mb-3">
          {label && (
            <label className="block text-sm font-medium text-gray-700">
              {label}
              {required && <span className="text-red-500 ml-1">*</span>}
            </label>
          )}
          {description && (
            <p className="text-sm text-gray-500 mt-1">{description}</p>
          )}
        </div>
      )}

      {/* Upload Area */}
      <div
        className={`
          relative border-2 border-dashed rounded-lg p-6 text-center transition-colors
          ${dragActive ? 'border-blue-500 bg-blue-50' : 'border-gray-300'}
          ${disabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer hover:border-gray-400 hover:bg-gray-50'}
          ${disabledStyles ? '' : ''}
        `}
        onDragEnter={handleDragIn}
        onDragLeave={handleDragOut}
        onDragOver={handleDrag}
        onDrop={handleDrop}
        onClick={openFileDialog}
      >
        <input
          ref={fileInputRef}
          type="file"
          accept={accept}
          multiple={multiple}
          onChange={handleInputChange}
          className="hidden"
          disabled={disabled}
        />
        
        <Upload className="w-12 h-12 text-gray-400 mx-auto mb-4" />
        <h3 className="text-lg font-medium text-gray-900 mb-2">
          {dragActive ? 'Drop files here' : 'Upload files'}
        </h3>
        <p className="text-sm text-gray-500 mb-4">
          {dragActive 
            ? 'Release to upload' 
            : `Drag and drop or click to select (${multiple ? 'multiple' : 'single'} file${multiple ? 's' : ''})`
          }
        </p>
        <p className="text-xs text-gray-400">
          Max {formatFileSize(maxSizePerFile)} per file
          {maxFiles > 1 && ` • Up to ${maxFiles} files`}
        </p>
      </div>

      {/* Errors */}
      {errors.length > 0 && (
        <div className="mt-3 p-3 bg-red-50 border border-red-200 rounded-md">
          {errors.map((error, index) => (
            <p key={index} className="text-sm text-red-600">{error}</p>
          ))}
        </div>
      )}

      {/* File List */}
      {files.length > 0 && (
        <div className="mt-4 space-y-3">
          {files.map((uploadedFile) => (
            <div key={uploadedFile.id} className="flex items-center space-x-3 p-3 bg-gray-50 rounded-lg">
              {/* Preview or File Icon */}
              <div className="flex-shrink-0">
                {showPreview && uploadedFile.preview ? (
                  <img
                    src={uploadedFile.preview}
                    alt={uploadedFile.file.name}
                    className="w-12 h-12 object-cover rounded"
                    style={{
                      maxWidth: previewMaxSize.width,
                      maxHeight: previewMaxSize.height,
                    }}
                  />
                ) : (
                  getFileIcon(uploadedFile.file)
                )}
              </div>

              {/* File Info */}
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-gray-900 truncate">
                  {uploadedFile.file.name}
                </p>
                <p className="text-sm text-gray-500">
                  {formatFileSize(uploadedFile.file.size)}
                </p>
                
                {/* Progress Bar */}
                {withProgress && uploadedFile.status === 'uploading' && (
                  <div className="mt-1">
                    <div className="w-full bg-gray-200 rounded-full h-2">
                      <div
                        className="bg-blue-600 h-2 rounded-full transition-all duration-300"
                        style={{ width: `${uploadedFile.progress || 0}%` }}
                      />
                    </div>
                    <p className="text-xs text-gray-500 mt-1">
                      {Math.round(uploadedFile.progress || 0)}%
                    </p>
                  </div>
                )}
                
                {/* Error Message */}
                {uploadedFile.status === 'error' && uploadedFile.error && (
                  <p className="text-sm text-red-600 mt-1">{uploadedFile.error}</p>
                )}
              </div>

              {/* Status and Actions */}
              <div className="flex items-center space-x-2">
                {getStatusIcon(uploadedFile.status)}
                
                <button
                  type="button"
                  onClick={() => removeFile(uploadedFile.id)}
                  className="text-gray-400 hover:text-red-500 focus:outline-none"
                  disabled={uploadedFile.status === 'uploading'}
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
});

FileUpload.displayName = 'FileUpload';

export default FileUpload;