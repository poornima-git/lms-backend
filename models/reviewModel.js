const mongoose = require('mongoose')

const reviewSchema = new mongoose.Schema({

    student: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'users',
        required: true
    },

    course: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'courses',
        required: true
    },

    rating: {
        type: Number,
        required: true,
        min: 1,
        max: 5
    },

    comment: {
        type: String,
        required: true
    },

    status: {
        type: String,
        enum: ['approved', 'reported', 'hidden'],
        default: 'approved'
    }

}, { timestamps: true })

const reviews = mongoose.model('reviews', reviewSchema)

module.exports = reviews