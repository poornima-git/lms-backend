
const mongoose = require('mongoose')

const certificateSchema = new mongoose.Schema({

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

    certificateId: {
        type: String,
        required: true,
        unique: true
    },

    issueDate: {
        type: Date,
        default: Date.now
    },

    status: {
        type: String,
        enum: ['pending', 'issued'],
        default: 'issued'
    }

}, { timestamps: true })

// One certificate per student for each course
certificateSchema.index(
    { student: 1, course: 1 },
    { unique: true }
)

const certificates = mongoose.model('certificates', certificateSchema)

module.exports = certificates
