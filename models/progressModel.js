const mongoose = require('mongoose')

const progressSchema = new mongoose.Schema({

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

    completedLessons: [
        {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'lessons'
        }
    ],

    totalLessons: {
        type: Number,
        default: 0
    },

    progressPercentage: {
        type: Number,
        default: 0
    },

    lastAccessed: {
        type: Date,
        default: Date.now
    }

}, { timestamps: true })

progressSchema.index({ student: 1, course: 1 }, { unique: true })

const progress = mongoose.model('progress', progressSchema)

module.exports = progress