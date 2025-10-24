import multer from 'multer';
import { v4 as uuid } from 'uuid';
import fs from 'fs';
import path from 'path';

const multerConfig = () => {
    // ✅ CREATE UPLOADS FOLDER IF IT DOESN'T EXIST
    const uploadDir = './uploads';
    if (!fs.existsSync(uploadDir)) {
        fs.mkdirSync(uploadDir, { recursive: true });
        console.log('✅ Created uploads folder');
    }

    const storage = multer.diskStorage({
        destination: function (req, file, cb) {
            cb(null, uploadDir);
        },

        filename: function (req, file, cb) {
            // Extract the file extension
            const fileExtension = file.originalname.split('.').pop();
            // Generate a unique filename using timestamp and UUID
            cb(null, `${Date.now()}-${uuid()}.${fileExtension}`);
        },
    });

    // Create and return a Multer instance with the configured storage
    const upload = multer({ 
        storage,
        limits: {
            fileSize: 500 * 1024 * 1024 // 500MB max file size
        },
        fileFilter: (req, file, cb) => {
            // Only allow video files
            if (file.mimetype.startsWith('video/')) {
                cb(null, true);
            } else {
                cb(new Error('Only video files are allowed!'), false);
            }
        }
    });
    
    return upload;
};

// Export the uploader middleware
export const uploader = (fieldName) => {
    // Return a middleware function
    return (req, res, next) => {
        // Get the Multer upload instance
        const upload = multerConfig();
        // Set up Multer to handle a single file upload for the specified field
        const isUploaded = upload.single(fieldName);

        // Execute the file upload
        isUploaded(req, res, function (error) {
            if (error) {
                console.error('Multer upload error:', error.message);
                // If there's an error, return a 400 status with an error message
                return res
                    .status(400)
                    .json({ error: error.message ?? 'File upload failed!' });
            }
            // If upload is successful, move to the next middleware
            next();
        });
    };
};
