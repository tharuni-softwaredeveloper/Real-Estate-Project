const multer = require('multer');
const path = require('path');
const fs = require('fs');
const sharp = require('sharp');

// Ensure upload directory exists
const uploadDir = process.env.UPLOAD_PATH || './uploads';
const imageDir = path.join(uploadDir, 'images');
const documentDir = path.join(uploadDir, 'documents');

[uploadDir, imageDir, documentDir].forEach(dir => {
    if (!fs.existsSync(dir)) {
        fs.mkdirSync(dir, { recursive: true });
    }
});

// Configure storage for images
const imageStorage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, imageDir);
    },
    filename: (req, file, cb) => {
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
        cb(null, 'img-' + uniqueSuffix + path.extname(file.originalname));
    }
});

// Configure storage for documents
const documentStorage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, documentDir);
    },
    filename: (req, file, cb) => {
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
        cb(null, 'doc-' + uniqueSuffix + path.extname(file.originalname));
    }
});

// File filter for images
const imageFilter = (req, file, cb) => {
    const allowedTypes = (process.env.ALLOWED_IMAGE_TYPES || 'jpg,jpeg,png,webp').split(',');
    const fileExtension = path.extname(file.originalname).toLowerCase().substring(1);
    
    if (allowedTypes.includes(fileExtension)) {
        cb(null, true);
    } else {
        cb(new Error(`Invalid image type. Allowed types: ${allowedTypes.join(', ')}`), false);
    }
};

// File filter for documents
const documentFilter = (req, file, cb) => {
    const allowedTypes = (process.env.ALLOWED_DOCUMENT_TYPES || 'pdf,doc,docx').split(',');
    const fileExtension = path.extname(file.originalname).toLowerCase().substring(1);
    
    if (allowedTypes.includes(fileExtension)) {
        cb(null, true);
    } else {
        cb(new Error(`Invalid document type. Allowed types: ${allowedTypes.join(', ')}`), false);
    }
};

// Create multer instances
const uploadImage = multer({
    storage: imageStorage,
    fileFilter: imageFilter,
    limits: {
        fileSize: parseInt(process.env.MAX_FILE_SIZE) || 10 * 1024 * 1024, // 10MB
        files: 10 // Max 10 files
    }
});

const uploadDocument = multer({
    storage: documentStorage,
    fileFilter: documentFilter,
    limits: {
        fileSize: parseInt(process.env.MAX_FILE_SIZE) || 10 * 1024 * 1024, // 10MB
        files: 5 // Max 5 files
    }
});

// General upload instance for mixed files
const upload = multer({
    storage: imageStorage,
    fileFilter: (req, file, cb) => {
        // Accept both images and documents
        const allowedTypes = ['jpg', 'jpeg', 'png', 'webp', 'pdf', 'doc', 'docx'];
        const fileExtension = path.extname(file.originalname).toLowerCase().substring(1);
        
        if (allowedTypes.includes(fileExtension)) {
            cb(null, true);
        } else {
            cb(new Error(`Invalid file type. Allowed types: ${allowedTypes.join(', ')}`), false);
        }
    },
    limits: {
        fileSize: parseInt(process.env.MAX_FILE_SIZE) || 10 * 1024 * 1024, // 10MB
        files: 10 // Max 10 files
    }
});

// Image processing middleware
const processImages = async (req, res, next) => {
    if (!req.files || req.files.length === 0) {
        return next();
    }

    try {
        const processedFiles = [];
        
        for (const file of req.files) {
            if (file.mimetype.startsWith('image/')) {
                const processedPath = await processImage(file.path);
                processedFiles.push({
                    ...file,
                    path: processedPath
                });
            } else {
                processedFiles.push(file);
            }
        }
        
        req.files = processedFiles;
        next();
    } catch (error) {
        next(error);
    }
};

// Process image with sharp
const processImage = async (imagePath) => {
    try {
        const filename = path.basename(imagePath);
        const processedPath = path.join(path.dirname(imagePath), 'processed-' + filename);
        
        await sharp(imagePath)
            .resize(1200, 800, { 
                fit: 'inside',
                withoutEnlargement: true 
            })
            .jpeg({ quality: 80 })
            .toFile(processedPath);
        
        // Remove original file
        fs.unlinkSync(imagePath);
        
        return processedPath;
    } catch (error) {
        console.error('Image processing error:', error);
        return imagePath; // Return original if processing fails
    }
};

// Generate thumbnail
const generateThumbnail = async (imagePath) => {
    try {
        const filename = path.basename(imagePath);
        const thumbnailPath = path.join(path.dirname(imagePath), 'thumb-' + filename);
        
        await sharp(imagePath)
            .resize(300, 200, { 
                fit: 'cover' 
            })
            .jpeg({ quality: 70 })
            .toFile(thumbnailPath);
        
        return thumbnailPath;
    } catch (error) {
        console.error('Thumbnail generation error:', error);
        return null;
    }
};

// Upload middleware for property images
const uploadPropertyImages = [
    uploadImage.array('images', 10),
    processImages
];

// Upload middleware for property documents
const uploadPropertyDocuments = uploadDocument.array('documents', 5);

// Upload middleware for profile images
const uploadProfileImage = uploadImage.single('profileImage');

// Error handling for upload
const handleUploadError = (error, req, res, next) => {
    if (error instanceof multer.MulterError) {
        if (error.code === 'LIMIT_FILE_SIZE') {
            return res.status(413).json({
                success: false,
                message: 'File too large. Maximum size is 10MB.',
                error: 'FILE_TOO_LARGE'
            });
        }
        if (error.code === 'LIMIT_FILE_COUNT') {
            return res.status(413).json({
                success: false,
                message: 'Too many files. Maximum 10 images allowed.',
                error: 'TOO_MANY_FILES'
            });
        }
        if (error.code === 'LIMIT_UNEXPECTED_FILE') {
            return res.status(400).json({
                success: false,
                message: 'Unexpected file field.',
                error: 'UNEXPECTED_FILE_FIELD'
            });
        }
    }
    
    if (error.message.includes('Invalid image type') || error.message.includes('Invalid document type')) {
        return res.status(400).json({
            success: false,
            message: error.message,
            error: 'INVALID_FILE_TYPE'
        });
    }
    
    next(error);
};

module.exports = {
    upload,
    uploadImage,
    uploadDocument,
    uploadPropertyImages,
    uploadPropertyDocuments,
    uploadProfileImage,
    processImages,
    processImage,
    generateThumbnail,
    handleUploadError
}; 