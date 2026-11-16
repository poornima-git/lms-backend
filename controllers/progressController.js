
const progress = require('../models/progressModel')
const lessons = require('../models/lessonModel')
const enrollments = require('../models/enrollmentModel')
const courses = require('../models/courseModel')
const certificates = require('../models/certificateModel')

// Mark a lesson as completed
exports.completeLessonController = async (req, res) => {
    try {
        const { lessonId } = req.params

        // Find the lesson
        const lesson = await lessons.findById(lessonId)

        if (!lesson) {
            return res.status(404).json({
                message: 'Lesson not found'
            })
        }

        // Only published lessons can be completed
        if (lesson.status !== 'published') {
            return res.status(403).json({
                message: 'This lesson is not available'
            })
        }

        // Check whether the course exists and is published
        const course = await courses.findById(lesson.course)

        if (!course || course.status !== 'published') {
            return res.status(403).json({
                message: 'This course is not available'
            })
        }

        // Check student enrollment
        const enrollment = await enrollments.findOne({
            student: req.userId,
            course: lesson.course
        })

        if (!enrollment) {
            return res.status(403).json({
                message: 'You must enroll in this course first'
            })
        }

        // Get all published lessons
        const publishedLessons = await lessons.find({
            course: lesson.course,
            status: 'published'
        }).select('_id')

        const totalLessons = publishedLessons.length

        if (totalLessons === 0) {
            return res.status(400).json({
                message: 'No published lessons available'
            })
        }

        // Find existing progress
        let studentProgress = await progress.findOne({
            student: req.userId,
            course: lesson.course
        })

        if (!studentProgress) {
            studentProgress = new progress({
                student: req.userId,
                course: lesson.course,
                completedLessons: []
            })
        }

        // Keep only IDs belonging to currently published lessons
        const publishedLessonIds = new Set(
            publishedLessons.map(item => String(item._id))
        )

        const validCompletedLessons = studentProgress.completedLessons
            .map(id => String(id))
            .filter(id => publishedLessonIds.has(id))

        // Add the current lesson only once
        if (!validCompletedLessons.includes(String(lessonId))) {
            validCompletedLessons.push(String(lessonId))
        }

        studentProgress.completedLessons = validCompletedLessons
        studentProgress.totalLessons = totalLessons

        // Calculate percentage
        studentProgress.progressPercentage = Math.min(
            100,
            Math.round(
                (validCompletedLessons.length / totalLessons) * 100
            )
        )

        studentProgress.lastAccessed = new Date()

        await studentProgress.save()

        // Complete enrollment and generate certificate
        if (studentProgress.progressPercentage === 100) {

            enrollment.status = 'completed'
            await enrollment.save()

            let certificate = await certificates.findOne({
                student: req.userId,
                course: lesson.course
            })

            if (!certificate) {
                certificate = new certificates({
                    student: req.userId,
                    course: lesson.course,
                    certificateId: `LH-${Date.now()}`,
                    status: 'issued'
                })

                await certificate.save()
            }
        }

        res.status(200).json({
            message: 'Lesson marked as completed',
            progress: studentProgress
        })

    } catch (error) {
        res.status(500).json({
            message: 'Failed to update progress',
            error: error.message
        })
    }
}


// Get progress for one course
exports.getCourseProgressController = async (req, res) => {
    try {
        const { courseId } = req.params

        // Only enrolled students can view course progress
        const enrollment = await enrollments.findOne({
            student: req.userId,
            course: courseId
        })

        if (!enrollment) {
            return res.status(403).json({
                message: 'You are not enrolled in this course'
            })
        }

        // Get published lessons and student progress
        const [publishedLessons, studentProgress] = await Promise.all([
            lessons.find({
                course: courseId,
                status: 'published'
            }).select('_id'),

            progress.findOne({
                student: req.userId,
                course: courseId
            }).populate('completedLessons', 'title order')
        ])

        const totalLessons = publishedLessons.length

        const publishedLessonIds = new Set(
            publishedLessons.map(item => String(item._id))
        )

        // Keep only completed lessons that are still published
        const completedLessons = studentProgress
            ? studentProgress.completedLessons.filter(item =>
                publishedLessonIds.has(String(item._id))
            )
            : []

        const progressPercentage = totalLessons > 0
            ? Math.min(
                100,
                Math.round((completedLessons.length / totalLessons) * 100)
            )
            : 0

        res.status(200).json({
            student: req.userId,
            course: courseId,
            completedLessons,
            totalLessons,
            progressPercentage,
            lastAccessed: studentProgress?.lastAccessed || null
        })

    } catch (error) {
        res.status(500).json({
            message: 'Failed to get course progress',
            error: error.message
        })
    }
}


// Get all progress for logged-in student
exports.getMyProgressController = async (req, res) => {
    try {
        const progressList = await progress.find({
            student: req.userId
        })
        .populate('course', 'title image category')
        .sort({ updatedAt: -1 })

        res.status(200).json(progressList)

    } catch (error) {
        res.status(500).json({
            message: 'Failed to get progress',
            error: error.message
        })
    }
}
