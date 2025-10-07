import { useState, useRef } from 'react';
import axios from 'axios';
import { FaUpload, FaFile, FaImage, FaVideo, FaTimes, FaSpinner } from 'react-icons/fa';

const FileUpload = ({ onUpload, accept = "*", maxSize = 50, multiple = false, type = "evidence" }) => {
  const [files, setFiles] = useState([]);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState(null);
  const fileInputRef = useRef(null);

  const handleFileSelect = (e) => {
    const selectedFiles = Array.from(e.target.files);
    const validFiles = selectedFiles.filter(file => {
      // Check file size
      if (file.size > maxSize * 1024 * 1024) {
        setError(`File ${file.name} is too large. Maximum size is ${maxSize}MB.`);
        return false;
      }

      // Check file type
      if (accept !== "*") {
        const acceptedTypes = accept.split(',').map(type => type.trim());
        const fileType = file.type.toLowerCase();
        const isAccepted = acceptedTypes.some(acceptedType => {
          if (acceptedType.startsWith('.')) {
            return file.name.toLowerCase().endsWith(acceptedType);
          }
          return fileType.includes(acceptedType.replace('*', ''));
        });

        if (!isAccepted) {
          setError(`File type not supported: ${file.name}`);
          return false;
        }
      }

      return true;
    });

    setFiles(prev => multiple ? [...prev, ...validFiles] : validFiles.slice(0, 1));
    setError(null);
  };

  const handleUpload = async () => {
    if (files.length === 0) return;

    setUploading(true);
    setError(null);

    try {
      const uploadPromises = files.map(async (file) => {
        const formData = new FormData();
        formData.append('file', file);

        const endpoint = type === 'avatar' ? '/api/uploads/avatar' : '/api/uploads/evidence';
        const response = await axios.post(endpoint, formData, {
          headers: {
            'Content-Type': 'multipart/form-data'
          }
        });

        return response.data.data;
      });

      const results = await Promise.all(uploadPromises);

      if (onUpload) {
        onUpload(multiple ? results : results[0]);
      }

      setFiles([]);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    } catch (error) {
      console.error('Upload error:', error);
      setError(error.response?.data?.error || 'Upload failed');
    } finally {
      setUploading(false);
    }
  };

  const removeFile = (index) => {
    setFiles(prev => prev.filter((_, i) => i !== index));
  };

  const getFileIcon = (file) => {
    const type = file.type.toLowerCase();
    if (type.includes('image')) return <FaImage className="text-green-500" />;
    if (type.includes('video')) return <FaVideo className="text-blue-500" />;
    return <FaFile className="text-gray-500" />;
  };

  const formatFileSize = (bytes) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  return (
    <div className="file-upload">
      {/* File Input */}
      <div className="mb-4">
        <input
          ref={fileInputRef}
          type="file"
          accept={accept}
          multiple={multiple}
          onChange={handleFileSelect}
          className="hidden"
          id="file-input"
        />
        <label
          htmlFor="file-input"
          className="flex flex-col items-center justify-center w-full h-32 border-2 border-gray-300 border-dashed rounded-lg cursor-pointer bg-gray-50 hover:bg-gray-100 transition-colors"
        >
          <div className="flex flex-col items-center justify-center pt-5 pb-6">
            <FaUpload className="w-8 h-8 mb-4 text-gray-500" />
            <p className="mb-2 text-sm text-gray-500">
              <span className="font-semibold">Click to upload</span> or drag and drop
            </p>
            <p className="text-xs text-gray-500">
              {accept === "*" ? "Any file type" : accept} (max {maxSize}MB)
            </p>
          </div>
        </label>
      </div>

      {/* File List */}
      {files.length > 0 && (
        <div className="mb-4">
          <h4 className="text-sm font-medium text-gray-900 mb-2">
            Selected Files ({files.length})
          </h4>
          <div className="space-y-2">
            {files.map((file, index) => (
              <div
                key={index}
                className="flex items-center justify-between p-3 bg-gray-50 rounded-lg"
              >
                <div className="flex items-center space-x-3">
                  {getFileIcon(file)}
                  <div>
                    <p className="text-sm font-medium text-gray-900 truncate max-w-xs">
                      {file.name}
                    </p>
                    <p className="text-xs text-gray-500">
                      {formatFileSize(file.size)}
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => removeFile(index)}
                  className="text-gray-400 hover:text-red-500 transition-colors"
                >
                  <FaTimes size={14} />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Error Message */}
      {error && (
        <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg">
          <p className="text-sm text-red-800">{error}</p>
        </div>
      )}

      {/* Upload Button */}
      {files.length > 0 && (
        <button
          onClick={handleUpload}
          disabled={uploading}
          className="w-full flex items-center justify-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 transition-colors"
        >
          {uploading ? (
            <>
              <FaSpinner className="animate-spin mr-2" size={14} />
              Uploading...
            </>
          ) : (
            <>
              <FaUpload className="mr-2" size={14} />
              Upload {files.length} File{files.length > 1 ? 's' : ''}
            </>
          )}
        </button>
      )}

      {/* Instructions */}
      <div className="mt-4 text-xs text-gray-500">
        <p className="mb-1">
          <strong>Supported formats:</strong>
          {type === 'evidence' && ' Images, videos, documents (PDF), and links'}
          {type === 'avatar' && ' Images (JPEG, PNG, GIF)'}
        </p>
        <p>
          <strong>Maximum file size:</strong> {maxSize}MB
        </p>
      </div>
    </div>
  );
};

export default FileUpload;