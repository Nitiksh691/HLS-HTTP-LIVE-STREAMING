import React, { useState } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import '../style/videoupload.css';

const VideoUpload = ({ onUploadSuccess }) => {
  const { token } = useAuth();
  const [selectedFile, setSelectedFile] = useState(null);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [uploading, setUploading] = useState(false);
  const [uploadStatus, setUploadStatus] = useState('');
  const [videoData, setVideoData] = useState(null);
  const [errorMessage, setErrorMessage] = useState('');
  const [isDragging, setIsDragging] = useState(false);

  const handleFileSelect = (file) => {
    if (file && !file.type.startsWith('video/')) {
      setErrorMessage('⚠️ Please select a valid video file');
      setSelectedFile(null);
      return;
    }
    
    if (file && file.size > 500 * 1024 * 1024) {
      setErrorMessage('⚠️ File size must be less than 500MB');
      setSelectedFile(null);
      return;
    }
    
    setSelectedFile(file);
    setErrorMessage('');
    setUploadStatus('');
    setUploadProgress(0);
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files[0];
    handleFileSelect(file);
  };

  const handleUpload = async () => {
    if (!selectedFile) {
      setErrorMessage('⚠️ Please select a file first');
      return;
    }

    const formData = new FormData();
    formData.append('video', selectedFile);

    setUploading(true);
    setUploadStatus('');
    setErrorMessage('');

    try {
      const response = await axios.post(
        'http://localhost:8000/api/upload',
        formData,
        {
          headers: {
            'Content-Type': 'multipart/form-data',
            'Authorization': `Bearer ${token}`
          },
          onUploadProgress: (progressEvent) => {
            const progress = Math.round(
              (progressEvent.loaded * 100) / progressEvent.total
            );
            setUploadProgress(progress);
          }
        }
      );

      if (response.data) {
        setUploadStatus('success');
        setVideoData(response.data);
        
        if (onUploadSuccess) {
          onUploadSuccess(response.data);
        }
      }
    } catch (error) {
      console.error('Upload error:', error);
      setUploadStatus('error');
      setErrorMessage(
        error.response?.data?.error || '❌ Upload failed. Please try again.'
      );
    } finally {
      setUploading(false);
    }
  };

  const handleReset = () => {
    setSelectedFile(null);
    setUploadProgress(0);
    setUploading(false);
    setUploadStatus('');
    setVideoData(null);
    setErrorMessage('');
  };

  const formatFileSize = (bytes) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return Math.round(bytes / Math.pow(k, i) * 100) / 100 + ' ' + sizes[i];
  };

  return (
    <div className="video-upload-wrapper">
      <div className="upload-card">
        <div className="upload-header">
          <div className="header-icon">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
            </svg>
          </div>
          <h2>Upload Your Video</h2>
          <p>Share your content with the world</p>
        </div>

        <div className="upload-body">
          {!selectedFile && !uploadStatus && (
            <div 
              className={`drop-zone ${isDragging ? 'dragging' : ''}`}
              onDragOver={handleDragOver}
              onDragLeave={handleDragLeave}
              onDrop={handleDrop}
            >
              <input
                id="video-file"
                type="file"
                accept="video/*"
                onChange={(e) => handleFileSelect(e.target.files[0])}
                className="file-input"
              />
              <label htmlFor="video-file" className="drop-zone-label">
                <div className="upload-icon-large">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
                  </svg>
                </div>
                <h3>Drag & Drop your video here</h3>
                <p>or click to browse</p>
                <div className="file-types">
                  <span className="badge">MP4</span>
                  <span className="badge">AVI</span>
                  <span className="badge">MOV</span>
                  <span className="badge">MKV</span>
                </div>
                <p className="size-limit">Maximum file size: 500MB</p>
              </label>
            </div>
          )}

          {selectedFile && !uploading && uploadStatus !== 'success' && (
            <div className="file-preview">
              <div className="file-card">
                <div className="file-icon">
                  <svg viewBox="0 0 24 24" fill="currentColor">
                    <path d="M4 6h16v12H4z"/>
                    <path d="M8 9l4 3-4 3V9z" fill="white"/>
                  </svg>
                </div>
                <div className="file-details">
                  <h4>{selectedFile.name}</h4>
                  <p>{formatFileSize(selectedFile.size)}</p>
                </div>
                <button onClick={handleReset} className="btn-remove">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>
              <button onClick={handleUpload} className="btn-primary btn-upload">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" />
                </svg>
                Upload Video
              </button>
            </div>
          )}

          {uploading && (
            <div className="upload-progress">
              <div className="progress-animation">
                <div className="spinner"></div>
              </div>
              <h3>Processing your video...</h3>
              <div className="progress-bar-container">
                <div className="progress-bar">
                  <div 
                    className="progress-fill" 
                    style={{ width: `${uploadProgress}%` }}
                  >
                    <span className="progress-text">{uploadProgress}%</span>
                  </div>
                </div>
              </div>
              <p className="progress-status">
                {uploadProgress < 100 
                  ? '⬆️ Uploading to server...' 
                  : '⚙️ Converting to HLS format...'}
              </p>
            </div>
          )}

          {uploadStatus === 'success' && videoData && (
            <div className="upload-success">
              <div className="success-animation">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <h3>Upload Successful! 🎉</h3>
              <div className="success-details">
                <div className="detail-item">
                  <span className="label">Video ID:</span>
                  <code>{videoData.videoID}</code>
                </div>
                <div className="detail-item">
                  <span className="label">Available Qualities:</span>
                  <div className="quality-badges">
                    <span className="quality-badge">360p</span>
                    <span className="quality-badge">480p</span>
                    <span className="quality-badge">720p HD</span>
                  </div>
                </div>
              </div>
              <button onClick={handleReset} className="btn-primary">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                </svg>
                Upload Another Video
              </button>
            </div>
          )}

          {uploadStatus === 'error' && (
            <div className="upload-error">
              <div className="error-icon">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <h3>Upload Failed</h3>
              <p>{errorMessage}</p>
              <button onClick={handleReset} className="btn-secondary">
                Try Again
              </button>
            </div>
          )}

          {errorMessage && !uploading && !uploadStatus && (
            <div className="error-banner">
              {errorMessage}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default VideoUpload;
