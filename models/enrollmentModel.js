const mongoose = require('mongoose')

const enrollmentSchema = new mongoose.Schema({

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

    enrolledAt: {
        type: Date,
        default: Date.now
    },

    status: {
        type: String,
        enum: ['active', 'completed'],
        default: 'active'
    }

}, { timestamps: true })

enrollmentSchema.index({ student: 1, course: 1 }, { unique: true })

const enrollments = mongoose.model('enrollments', enrollmentSchema)

module.exports = enrollments