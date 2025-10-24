import express from "express";
import dotenv from "dotenv";
import cors from "cors";
import cookieParser from "cookie-parser";
import bodyParser from "body-parser";
import connectDB from "./utils/db.js";
import { v4 as uuid } from "uuid";
import { uploader } from "./middleware/uploads.js";
import fs from "fs";
import path from "path";
import { exec } from "child_process";

import authRoutes from "./routes/auth.js";
import homeRoutes from "./routes/Home.js";

const app = express();
dotenv.config();

const PORT = process.env.PORT || 8000;

// ✅ FIXED: FFmpeg path with proper escaping
const FFMPEG_PATH = 'C:/ffmpeg/ffmpeg-2025-10-21-git-535d4047d3-full_build/bin/ffmpeg.exe';

// Create required folders on startup
const requiredFolders = ['./uploads', './hls-output'];
requiredFolders.forEach(folder => {
  if (!fs.existsSync(folder)) {
    fs.mkdirSync(folder, { recursive: true });
    console.log(`✅ Created folder: ${folder}`);
  }
});

// CORS configuration
app.use(cors({
  origin: "http://localhost:5173",
  credentials: true
}));

app.use(cookieParser());
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/home', homeRoutes);

// Serve static HLS files
app.use('/hls-output', express.static(path.join(process.cwd(), 'hls-output')));

// Upload endpoint
app.post("/api/upload", uploader('video'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: "No file uploaded" });
    }

    const videoID = uuid();
    const uploadedVideoPath = req.file.path;
    const outputfolderRootPath = `./hls-output/${videoID}`;

    const outputfolderSubDirectoryRoot = {
      '360p': `${outputfolderRootPath}/360p`,
      '480p': `${outputfolderRootPath}/480p`,
      '720p': `${outputfolderRootPath}/720p`,
    };

    // Create HLS output directories
    if (!fs.existsSync(outputfolderRootPath)) {
      fs.mkdirSync(outputfolderSubDirectoryRoot['360p'], { recursive: true });
      fs.mkdirSync(outputfolderSubDirectoryRoot['480p'], { recursive: true });
      fs.mkdirSync(outputfolderSubDirectoryRoot['720p'], { recursive: true });
    }

    // ✅ FIXED: Use FFMPEG_PATH with proper escaping
    const ffmpegCommands = [
      `"${FFMPEG_PATH}" -i "${uploadedVideoPath}" -vf "scale=w=640:h=360" -c:v libx264 -b:v 800k -c:a aac -b:a 128k -f hls -hls_time 10 -hls_playlist_type vod -hls_segment_filename "${outputfolderSubDirectoryRoot['360p']}/segment%03d.ts" -start_number 0 "${outputfolderSubDirectoryRoot['360p']}/index.m3u8"`,
      
      `"${FFMPEG_PATH}" -i "${uploadedVideoPath}" -vf "scale=w=854:h=480" -c:v libx264 -b:v 1400k -c:a aac -b:a 128k -f hls -hls_time 10 -hls_playlist_type vod -hls_segment_filename "${outputfolderSubDirectoryRoot['480p']}/segment%03d.ts" -start_number 0 "${outputfolderSubDirectoryRoot['480p']}/index.m3u8"`,
      
      `"${FFMPEG_PATH}" -i "${uploadedVideoPath}" -vf "scale=w=1280:h=720" -c:v libx264 -b:v 2400k -c:a aac -b:a 128k -f hls -hls_time 10 -hls_playlist_type vod -hls_segment_filename "${outputfolderSubDirectoryRoot['720p']}/segment%03d.ts" -start_number 0 "${outputfolderSubDirectoryRoot['720p']}/index.m3u8"`,
    ];

    const execCommand = (command) => {
      return new Promise((resolve, reject) => {
        exec(command, (error, stdout, stderr) => {
          if (error) {
            console.error(`FFmpeg Error: ${error.message}`);
            reject(error);
            return;
          }
          resolve(stdout);
        });
      });
    };

    console.log(`🎬 Converting video: ${videoID}`);
    
    // Execute all FFmpeg commands in parallel
    await Promise.all(ffmpegCommands.map((cmd) => execCommand(cmd)));

    console.log(`✅ Video converted: ${videoID}`);

    // Create master playlist
    const masterPlaylistPath = `${outputfolderRootPath}/index.m3u8`;
    const masterPlaylistContent = `#EXTM3U
#EXT-X-VERSION:3
#EXT-X-STREAM-INF:BANDWIDTH=800000,RESOLUTION=640x360
360p/index.m3u8
#EXT-X-STREAM-INF:BANDWIDTH=1400000,RESOLUTION=854x480
480p/index.m3u8
#EXT-X-STREAM-INF:BANDWIDTH=2400000,RESOLUTION=1280x720
720p/index.m3u8`;

    fs.writeFileSync(masterPlaylistPath, masterPlaylistContent);

    // Delete original uploaded file to save space
    try {
      fs.unlinkSync(uploadedVideoPath);
      console.log(`🗑️ Deleted original file: ${uploadedVideoPath}`);
    } catch (err) {
      console.error(`Failed to delete original file: ${err}`);
    }

    const videoURL = {
      master: `http://localhost:${PORT}/hls-output/${videoID}/index.m3u8`,
      '360p': `http://localhost:${PORT}/hls-output/${videoID}/360p/index.m3u8`,
      '480p': `http://localhost:${PORT}/hls-output/${videoID}/480p/index.m3u8`,
      '720p': `http://localhost:${PORT}/hls-output/${videoID}/720p/index.m3u8`
    };

    return res.status(200).json({ 
      videoID, 
      videoURL,
      message: "Video uploaded and converted successfully!"
    });

  } catch (error) {
    console.error(`❌ HLS conversion error: ${error.message}`);

    // Cleanup on error
    if (req.file && req.file.path) {
      try {
        if (fs.existsSync(req.file.path)) {
          fs.unlinkSync(req.file.path);
        }
      } catch (err) {
        console.error(`Failed to delete original video file: ${err}`);
      }
    }

    return res.status(500).json({ 
      error: 'Video conversion failed! Please try again.' 
    });
  }
});

connectDB();

app.listen(PORT, () => {
  console.log(`🚀 Server started on port ${PORT}`);
  console.log(`📁 Uploads folder: ${path.resolve('./uploads')}`);
  console.log(`📁 HLS output folder: ${path.resolve('./hls-output')}`);
  console.log(`🎬 FFmpeg path: ${FFMPEG_PATH}`);
});
