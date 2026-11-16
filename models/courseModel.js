const mongoose = require('mongoose')

const courseSchema = new mongoose.Schema({

    title: {
        type: String,
        required: true
    },

    description: {
        type: String,
        required: true
    },

    category: {
        type: String,
        required: true
    },

    level: {
        type: String,
        enum: ['Beginner', 'Intermediate', 'Advanced'],
        required: true
    },

    image: {
        type: String,
        default: ""
    },

    instructor: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'users',
        required: true
    },

    status: {
        type: String,
        enum: ['draft', 'pending', 'published', 'rejected'],
        default: 'draft'
    },

    rating: {
        type: Number,
        default: 0
    },

    totalReviews: {
        type: Number,
        default: 0
    },

    duration: {
        type: String,
        default: ""
    }

}, { timestamps: true })

const courses = mongoose.model('courses', courseSchema)

module.exports = courses