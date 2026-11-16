const multer = require('multer')
const path = require('path')
const fs = require('fs')

// File storage configuration
const storage = multer.diskStorage({

    destination: (req, file, callback) => {

        let uploadFolder = ''

        if (file.fieldname === 'image') {
            uploadFolder = './uploads/courses'
        }
        else if (file.fieldname === 'file') {
            uploadFolder = './uploads/lessons'
        }
        else if (file.fieldname === 'picture') {
            uploadFolder = './uploads/profiles'
        }
        else {
            return callback(new Error('Invalid file field'))
        }

        // Create folder if it does not exist
        fs.mkdirSync(uploadFolder, { recursive: true })

        callback(null, uploadFolder)
    },

    filename: (req, file, callback) => {
        const uniqueName = `${Date.now()}-${Math.round(Math.random() * 1E9)}${path.extname(file.originalname)}`
        callback(null, uniqueName)
    }
})

// Validate uploaded files
const fileFilter = (req, file, callback) => {

    if (file.fieldname === 'image' || file.fieldname === 'picture') {

        if (file.mimetype.startsWith('image/')) {
            return callback(null, true)
        }

        return callback(new Error('Only image files are allowed'))
    }

    if (file.fieldname === 'file') {

        const allowedTypes = [
            'video/mp4',
            'video/webm',
            'video/quicktime',
            'application/pdf',
            'application/msword',
            'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
            'text/plain'
        ]

        if (allowedTypes.includes(file.mimetype)) {
            return callback(null, true)
        }

        return callback(new Error('Unsupported lesson file type'))
    }

    callback(new Error('Invalid file field'))
}

// Multer upload configuration
const multerMiddleware = multer({
    storage,
    fileFilter,
    limits: {
        fileSize: 500 * 1024 * 1024
    }
})

module.exports = multerMiddleware
