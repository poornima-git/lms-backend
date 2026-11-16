const mongoose = require('mongoose')

const quizResultSchema = new mongoose.Schema({

    student: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'users',
        required: true
    },

    quiz: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'quizzes',
        required: true
    },

    course: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'courses',
        required: true
    },

    answers: [
        {
            questionId: {
                type: mongoose.Schema.Types.ObjectId
            },

            selectedAnswer: {
                type: Number,
                default: -1
            },

            isCorrect: {
                type: Boolean,
                default: false
            }
        }
    ],

    score: {
        type: Number,
        default: 0
    },

    totalMarks: {
        type: Number,
        required: true
    },

    percentage: {
        type: Number,
        default: 0
    },

    passed: {
        type: Boolean,
        default: false
    },

    attemptedAt: {
        type: Date,
        default: Date.now
    }

}, { timestamps: true })

const quizResults = mongoose.model('quizResults', quizResultSchema)

module.exports = quizResults