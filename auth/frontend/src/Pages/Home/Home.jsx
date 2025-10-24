import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import VideoUpload from '../../components/VideoUpload';
import VideoPlayer from '../../components/VideoPlayer';
import '../../style/home.css';

const Home = () => {
  const { user } = useAuth();
  const [uploadedVideoId, setUploadedVideoId] = useState(null);

  const handleUploadSuccess = (videoData) => {
    console.log('Upload successful:', videoData); // Debug log
    setUploadedVideoId(videoData.videoID);
  };

  return (
    <div className="home-container">
      <div className="hero-section">
        <div className="hero-content">
          <div className="welcome-badge">
            <svg viewBox="0 0 24 24" fill="currentColor">
              <path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5"/>
            </svg>
            <span>Welcome Back</span>
          </div>
          <h1>Hello, {user?.name}! 👋</h1>
          <p>Upload your videos and stream them with adaptive quality streaming technology</p>
          <div className="hero-stats">
            <div className="stat-card">
              <div className="stat-icon">🎬</div>
              <div className="stat-info">
                <span className="stat-number">3</span>
                <span className="stat-label">Quality Levels</span>
              </div>
            </div>
            <div className="stat-card">
              <div className="stat-icon">⚡</div>
              <div className="stat-info">
                <span className="stat-number">Fast</span>
                <span className="stat-label">HLS Streaming</span>
              </div>
            </div>
            <div className="stat-card">
              <div className="stat-icon">🔒</div>
              <div className="stat-info">
                <span className="stat-number">Secure</span>
                <span className="stat-label">Private Upload</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Upload Section */}
      <VideoUpload onUploadSuccess={handleUploadSuccess} />

      {/* Player Section - Shows after successful upload */}
      {uploadedVideoId && (
        <div className="player-section">
          <div className="section-header">
            <h2>Your Video is Ready! 🎉</h2>
            <p>Stream your video in adaptive quality</p>
          </div>
          <VideoPlayer videoId={uploadedVideoId} />
        </div>
      )}

      {/* Test existing video - Remove this after testing */}
      {/* <VideoPlayer videoId="745f71b9-3043-40ae-9f3f-19b37f578eb9" /> */}
    </div>
  );
};

export default Home;
