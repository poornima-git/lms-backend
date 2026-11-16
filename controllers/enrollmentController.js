const enrollments = require('../models/enrollmentModel')
const courses = require('../models/courseModel')
const progress = require('../models/progressModel')
const quizResults = require('../models/quizResultModel')

// Enroll in a course
exports.enrollCourseController = async (req, res) => {
    try {
        const { courseId } = req.body

        if (!courseId) {
            return res.status(400).json({
                message: 'Course ID is required'
            })
        }

        const course = await courses.findById(courseId)

        if (!course || course.status !== 'published') {
            return res.status(404).json({
                message: 'Published course not found'
            })
        }

        const existingEnrollment = await enrollments.findOne({
            student: req.userId,
            course: courseId
        })

        if (existingEnrollment) {
            return res.status(409).json({
                message: 'You are already enrolled in this course'
            })
        }

        const enrollment = new enrollments({
            student: req.userId,
            course: courseId
        })

        await enrollment.save()

        res.status(201).json({
            message: 'Successfully enrolled in course',
            enrollment
        })

    } catch (error) {
        res.status(500).json({
            message: 'Enrollment failed',
            error: error.message
        })
    }
}

// Get student's enrolled courses
exports.getMyCoursesController = async (req, res) => {
    try {
        const myCourses = await enrollments.find({
            student: req.userId
        })
        .populate({
            path: 'course',
            populate: {
                path: 'instructor',
                select: 'username'
            }
        })
        .sort({ createdAt: -1 })

        res.status(200).json(myCourses)

    } catch (error) {
        res.status(500).json({
            message: 'Failed to get enrolled courses',
            error: error.message
        })
    }
}

// Check whether student is enrolled in a course
exports.checkEnrollmentController = async (req, res) => {
    try {
        const enrollment = await enrollments.findOne({
            student: req.userId,
            course: req.params.courseId
        })

        res.status(200).json({
            enrolled: !!enrollment,
            enrollment
        })

    } catch (error) {
        res.status(500).json({
            message: 'Failed to check enrollment',
            error: error.message
        })
    }
}
// Get students enrolled in instructor's courses
exports.getInstructorStudentsController = async (req, res) => {
    try {
        // Find courses created by this instructor
        const instructorCourses = await courses.find({
            instructor: req.userId
        }).select('_id title')

        const courseIds = instructorCourses.map(course => course._id)

        if (courseIds.length === 0) {
            return res.status(200).json([])
        }

        // Find enrollments for those courses
        const studentEnrollments = await enrollments.find({
            course: { $in: courseIds }
        })
        .populate('student', 'username email picture')
        .populate('course', 'title')
        .sort({ createdAt: -1 })

        const studentIds = studentEnrollments
            .filter(item => item.student)
            .map(item => item.student._id)

        // Get progress records for these students and courses
        const progressRecords = await progress.find({
            student: { $in: studentIds },
            course: { $in: courseIds }
        })

        // Get quiz results, newest attempts first
        const resultRecords = await quizResults.find({
            student: { $in: studentIds },
            course: { $in: courseIds }
        }).sort({ attemptedAt: -1 })

        // Create a lookup for course progress
        const progressMap = {}

        progressRecords.forEach(item => {
            const key = `${item.student}_${item.course}`
            progressMap[key] = item.progressPercentage || 0
        })

        // Keep the latest quiz result for each student and course
        const quizMap = {}

        resultRecords.forEach(item => {
            const key = `${item.student}_${item.course}`

            if (!quizMap[key]) {
                quizMap[key] = item.percentage
            }
        })

        // Prepare student information for the frontend
        const students = studentEnrollments
            .filter(item => item.student && item.course)
            .map(item => {
                const key = `${item.student._id}_${item.course._id}`

                const studentProgress = progressMap[key] || 0

                const status =
                    item.status === 'completed' || studentProgress >= 100
                        ? 'Completed'
                        : 'Active'

                return {
                    _id: item._id,
                    student: item.student,
                    course: item.course,
                    progress: studentProgress,
                    quizScore: quizMap[key] ?? null,
                    status
                }
            })

        res.status(200).json(students)

    } catch (error) {
        res.status(500).json({
            message: 'Failed to get instructor students',
            error: error.message
        })
    }
}