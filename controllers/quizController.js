
const quizzes = require('../models/quizModel')
const courses = require('../models/courseModel')
const enrollments = require('../models/enrollmentModel')

// Add quiz
exports.addQuizController = async (req, res) => {
    try {
        const { course, lesson, title, timeLimit, questions } = req.body

        if (!course || !title || !questions || questions.length === 0) {
            return res.status(400).json({
                message: 'Course, title and questions are required'
            })
        }

        const existingCourse = await courses.findById(course)

        if (!existingCourse) {
            return res.status(404).json({
                message: 'Course not found'
            })
        }

        if (String(existingCourse.instructor) !== String(req.userId)) {
            return res.status(403).json({
                message: 'You cannot create a quiz for this course'
            })
        }

        if (existingCourse.status !== 'published') {
            return res.status(403).json({
                message: 'You can create quizzes only for published courses'
            })
        }

        const quiz = new quizzes({
            course,
            lesson: lesson || null,
            title,
            timeLimit: timeLimit || 0,
            questions,
            totalMarks: questions.reduce((total, question) => {
                return total + Number(question.marks || 1)
            }, 0),
            status: 'draft'
        })

        await quiz.save()

        res.status(201).json({
            message: 'Quiz created successfully',
            quiz
        })

    } catch (error) {
        res.status(500).json({
            message: 'Quiz creation failed',
            error: error.message
        })
    }
}

// Get quizzes for a course
exports.getCourseQuizzesController = async (req, res) => {
    try {
        const { courseId } = req.params

        const course = await courses.findById(courseId)

        if (!course) {
            return res.status(404).json({
                message: 'Course not found'
            })
        }

        if (req.role === 'student') {
            const enrollment = await enrollments.findOne({
                student: req.userId,
                course: courseId
            })

            if (!enrollment) {
                return res.status(403).json({
                    message: 'Please enroll in this course first'
                })
            }

        } else if (
            req.role === 'instructor' &&
            String(course.instructor) !== String(req.userId)
        ) {
            return res.status(403).json({
                message: 'You cannot access these quizzes'
            })
        }

        const quizList = await quizzes.find({
            course: courseId,
            ...(req.role === 'student' ? { status: 'published' } : {})
        }).select(
            req.role === 'student'
                ? '-questions.correctAnswer'
                : ''
        )

        res.status(200).json(quizList)

    } catch (error) {
        res.status(500).json({
            message: 'Failed to get quizzes',
            error: error.message
        })
    }
}

// Get one quiz
exports.getSingleQuizController = async (req, res) => {
    try {
        const quiz = await quizzes.findById(req.params.quizId)

        if (!quiz) {
            return res.status(404).json({
                message: 'Quiz not found'
            })
        }

        const course = await courses.findById(quiz.course)

        if (!course) {
            return res.status(404).json({
                message: 'Course not found'
            })
        }

        if (req.role === 'student') {
            const enrollment = await enrollments.findOne({
                student: req.userId,
                course: course._id
            })

            if (!enrollment || quiz.status !== 'published') {
                return res.status(403).json({
                    message: 'You cannot access this quiz'
                })
            }

            // Never send correct answers to students before submission.
            const quizData = quiz.toObject()

            quizData.questions = quizData.questions.map(question => {
                delete question.correctAnswer
                return question
            })

            return res.status(200).json(quizData)
        }

        if (
            req.role === 'instructor' &&
            String(course.instructor) !== String(req.userId)
        ) {
            return res.status(403).json({
                message: 'You cannot access this quiz'
            })
        }

        res.status(200).json(quiz)

    } catch (error) {
        res.status(500).json({
            message: 'Failed to get quiz',
            error: error.message
        })
    }
}

// Update quiz
exports.updateQuizController = async (req, res) => {
    try {
        const quiz = await quizzes.findById(req.params.quizId)

        if (!quiz) {
            return res.status(404).json({
                message: 'Quiz not found'
            })
        }

        const course = await courses.findById(quiz.course)

        if (!course || String(course.instructor) !== String(req.userId)) {
            return res.status(403).json({
                message: 'You cannot update this quiz'
            })
        }

        if (course.status !== 'published') {
            return res.status(403).json({
                message: 'You can update quizzes only in published courses'
            })
        }

        const { title, lesson, timeLimit, questions, status } = req.body

        quiz.title = title || quiz.title
        quiz.lesson = lesson || quiz.lesson
        quiz.timeLimit = timeLimit ?? quiz.timeLimit

        if (questions) {
            quiz.questions = questions
            quiz.totalMarks = questions.reduce((total, question) => {
                return total + Number(question.marks || 1)
            }, 0)
        }

        if (['draft', 'published'].includes(status)) {
            quiz.status = status
        }

        await quiz.save()

        res.status(200).json({
            message: 'Quiz updated successfully',
            quiz
        })

    } catch (error) {
        res.status(500).json({
            message: 'Quiz update failed',
            error: error.message
        })
    }
}

// Delete quiz
exports.deleteQuizController = async (req, res) => {
    try {
        const quiz = await quizzes.findById(req.params.quizId)

        if (!quiz) {
            return res.status(404).json({
                message: 'Quiz not found'
            })
        }

        const course = await courses.findById(quiz.course)

        if (!course || String(course.instructor) !== String(req.userId)) {
            return res.status(403).json({
                message: 'You cannot delete this quiz'
            })
        }

        // Only allow deletion when the course is published
        if (course.status !== 'published') {
            return res.status(403).json({
                message: 'You can delete quizzes only from published courses'
            })
        }

        await quiz.deleteOne()

        res.status(200).json({
            message: 'Quiz deleted successfully'
        })

    } catch (error) {
        res.status(500).json({
            message: 'Quiz deletion failed',
            error: error.message
        })
    }
}
