const mongoose = require('mongoose')

const quizSchema = new mongoose.Schema({

    course: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'courses',
        required: true
    },

    lesson: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'lessons',
        default: null
    },

    title: {
        type: String,
        required: true
    },

    timeLimit: {
        type: Number,
        default: 15
    },

    totalMarks: {
        type: Number,
        required: true
    },

    questions: [
        {
            question: {
                type: String,
                required: true
            },

            options: [
                {
                    type: String,
                    required: true
                }
            ],

            correctAnswer: {
                type: Number,
                required: true
            },

            marks: {
                type: Number,
                default: 1
            }
        }
    ],

    status: {
        type: String,
        enum: ['draft', 'published'],
        default: 'draft'
    }

}, { timestamps: true })

const quizzes = mongoose.model('quizzes', quizSchema)

module.exports = quizzes