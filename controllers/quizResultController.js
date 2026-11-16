const quizzes = require('../models/quizModel')
const quizResults = require('../models/quizResultModel')
const enrollments = require('../models/enrollmentModel')

// Submit quiz and calculate result
exports.submitQuizController = async (req, res) => {
    try {
        const { answers } = req.body
        const { quizId } = req.params

        if (!Array.isArray(answers)) {
            return res.status(400).json({
                message: 'Please submit your quiz answers'
            })
        }

        const quiz = await quizzes.findById(quizId)

        if (!quiz || quiz.status !== 'published') {
            return res.status(404).json({
                message: 'Published quiz not found'
            })
        }

        const enrollment = await enrollments.findOne({
            student: req.userId,
            course: quiz.course
        })

        if (!enrollment) {
            return res.status(403).json({
                message: 'You must enroll in this course first'
            })
        }

        const resultAnswers = []
        let score = 0

        quiz.questions.forEach(question => {
            const submittedAnswer = answers.find(answer => {
                return String(answer.questionId) === String(question._id)
            })

            const selectedAnswer = submittedAnswer
                ? Number(submittedAnswer.selectedAnswer)
                : -1

            const isCorrect = selectedAnswer === question.correctAnswer

            if (isCorrect) {
                score += Number(question.marks || 1)
            }

            resultAnswers.push({
                questionId: question._id,
                selectedAnswer,
                isCorrect
            })
        })

        const totalMarks = quiz.questions.reduce((total, question) => {
            return total + Number(question.marks || 1)
        }, 0)

        const percentage = totalMarks > 0
            ? Math.round((score / totalMarks) * 100)
            : 0

        const passed = percentage >= 50

        const result = new quizResults({
            student: req.userId,
            quiz: quiz._id,
            course: quiz.course,
            answers: resultAnswers,
            score,
            totalMarks,
            percentage,
            passed
        })

        await result.save()

        res.status(201).json({
            message: 'Quiz submitted successfully',
            result
        })

    } catch (error) {
        res.status(500).json({
            message: 'Quiz submission failed',
            error: error.message
        })
    }
}

// Get logged-in student's quiz results
exports.getMyQuizResultsController = async (req, res) => {
    try {
        const results = await quizResults.find({
            student: req.userId
        })
        .populate('quiz', 'title')
        .populate('course', 'title')
        .sort({ createdAt: -1 })

        res.status(200).json(results)

    } catch (error) {
        res.status(500).json({
            message: 'Failed to get quiz results',
            error: error.message
        })
    }
}


// Instructor: get results for a quiz
exports.getQuizResultsController = async (req, res) => {
    try {
        const quiz = await quizzes.findById(req.params.quizId)

        if (!quiz) {
            return res.status(404).json({
                message: 'Quiz not found'
            })
        }

        if (req.role === 'instructor') {
            const courses = require('../models/courseModel')

            const course = await courses.findById(quiz.course)

            if (!course || String(course.instructor) !== String(req.userId)) {
                return res.status(403).json({
                    message: 'You cannot view these quiz results'
                })
            }
        }

        const results = await quizResults.find({
            quiz: quiz._id
        })
        .populate('student', 'username email')
        .sort({ createdAt: -1 })

        res.status(200).json(results)

    } catch (error) {
        res.status(500).json({
            message: 'Failed to get quiz results',
            error: error.message
        })
    }
}
