const mongoose = require('mongoose')

const lessonSchema = new mongoose.Schema({

    course: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'courses',
        required: true
    },

    title: {
        type: String,
        required: true
    },

    description: {
        type: String,
        default: ""
    },

    lessonType: {
        type: String,
        enum: ['video', 'pdf', 'text'],
        required: true
    },

    videoUrl: {
        type: String,
        default: ""
    },

    content: {
        type: String,
        default: ""
    },

    file: {
        type: String,
        default: ""
    },

    duration: {
        type: Number,
        default: 0
    },

    module: {
        type: String,
        default: ""
    },

    order: {
        type: Number,
        default: 1
    },

    status: {
        type: String,
        enum: ['draft', 'published'],
        default: 'published'
    }

}, { timestamps: true })

const lessons = mongoose.model('lessons', lessonSchema)

module.exports = lessons