import React, { useEffect, useRef, useState } from 'react';
import videojs from 'video.js';
import 'video.js/dist/video-js.css';
import '../style/videoplayer.css';

const VideoPlayer = ({ videoId, autoPlay = false }) => {
  const videoRef = useRef(null);
  const playerRef = useRef(null);
  const playerContainerRef = useRef(null);
  const [error, setError] = useState(null);
  
  const masterPlaylistUrl = `http://localhost:8000/hls-output/${videoId}/index.m3u8`;

  useEffect(() => {
    if (!videoId) {
      setError('No video ID provided');
      return;
    }

    // ✅ Make sure we have both refs before initializing
    if (!videoRef.current || !playerContainerRef.current) {
      return;
    }

    // ✅ Wait for next tick to ensure DOM is ready
    const timer = setTimeout(() => {
      if (playerRef.current) {
        // Player already exists, just update source
        playerRef.current.src({
          src: masterPlaylistUrl,
          type: 'application/x-mpegURL'
        });
        return;
      }

      // ✅ Create new player only if element exists in DOM
      if (videoRef.current && document.body.contains(videoRef.current)) {
        console.log('🎬 Initializing player for:', videoId);
        
        const player = videojs(videoRef.current, {
          controls: true,
          autoplay: autoPlay,
          preload: 'auto',
          fluid: true,
          responsive: true,
          html5: {
            vhs: {
              overrideNative: true
            },
            nativeVideoTracks: false,
            nativeAudioTracks: false,
            nativeTextTracks: false
          },
          sources: [{
            src: masterPlaylistUrl,
            type: 'application/x-mpegURL'
          }]
        });

        player.ready(function() {
          console.log('✅ Player is ready');
        });

        player.on('error', function() {
          const error = player.error();
          console.error('❌ Video error:', error);
          setError(`Failed to load video: ${error?.message || 'Unknown error'}`);
        });

        player.on('loadedmetadata', function() {
          console.log('✅ Video metadata loaded');
        });

        playerRef.current = player;
      }
    }, 100); // Small delay to ensure DOM is ready

    return () => {
      clearTimeout(timer);
    };
  }, [videoId, masterPlaylistUrl, autoPlay]);

  // ✅ Cleanup on unmount
  useEffect(() => {
    return () => {
      if (playerRef.current) {
        console.log('🗑️ Disposing player');
        playerRef.current.dispose();
        playerRef.current = null;
      }
    };
  }, []);

  if (!videoId) {
    return (
      <div className="video-player-wrapper">
        <div className="player-card">
          <div className="player-error">
            <p>No video to display</p>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="video-player-wrapper">
        <div className="player-card">
          <div className="player-error">
            <p style={{ color: '#ef4444', padding: '20px' }}>{error}</p>
            <a 
              href={masterPlaylistUrl} 
              target="_blank" 
              rel="noopener noreferrer"
              style={{ color: '#667eea', textDecoration: 'underline' }}
            >
              Try opening video directly
            </a>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="video-player-wrapper" ref={playerContainerRef}>
      <div className="player-card">
        <div className="player-header">
          <div className="player-title">
            <svg viewBox="0 0 24 24" fill="currentColor">
              <path d="M8 5v14l11-7z"/>
            </svg>
            <span>Now Playing</span>
          </div>
          <div className="quality-indicator">
            <span className="quality-dot"></span>
            Auto
          </div>
        </div>
        
        <div className="player-container">
          <div data-vjs-player>
            <video
              ref={videoRef}
              className="video-js vjs-big-play-centered vjs-theme-custom"
              playsInline
            />
          </div>
        </div>

        <div className="player-footer">
          <div className="video-info-card">
            <div className="info-item">
              <span className="info-label">Video ID</span>
              <code className="info-value">{videoId}</code>
            </div>
            <div className="info-item">
              <span className="info-label">Stream URL</span>
              <a 
                href={masterPlaylistUrl} 
                target="_blank" 
                rel="noopener noreferrer"
                style={{ fontSize: '0.85rem', color: '#667eea', wordBreak: 'break-all' }}
              >
                {masterPlaylistUrl}
              </a>
            </div>
            <div className="quality-options">
              <div className="quality-option active">
                <svg viewBox="0 0 24 24" fill="currentColor">
                  <circle cx="12" cy="12" r="10"/>
                  <path fill="white" d="M12 6v6l4 2"/>
                </svg>
                <span>360p</span>
              </div>
              <div className="quality-option active">
                <svg viewBox="0 0 24 24" fill="currentColor">
                  <circle cx="12" cy="12" r="10"/>
                  <path fill="white" d="M12 6v6l4 2"/>
                </svg>
                <span>480p</span>
              </div>
              <div className="quality-option active">
                <svg viewBox="0 0 24 24" fill="currentColor">
                  <circle cx="12" cy="12" r="10"/>
                  <path fill="white" d="M12 6v6l4 2"/>
                </svg>
                <span>720p HD</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default VideoPlayer;
