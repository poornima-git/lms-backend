const courses = require('../models/courseModel')
const lessons = require('../models/lessonModel')
const enrollments = require('../models/enrollmentModel')
const quizzes = require('../models/quizModel')
const reviews = require('../models/reviewModel')
const progress = require('../models/progressModel')
const certificates = require('../models/certificateModel')

// Add course
exports.addCourseController = async (req, res) => {
    try {
        const { title, description, category, level, duration, status } = req.body

        if (!title || !description || !category || !level) {
            return res.status(400).json({
                message: 'Please fill all required course details'
            })
        }

        const course = new courses({
            title,
            description,
            category,
            level,
            duration,
            instructor: req.userId,
            image: req.file ? `/uploads/courses/${req.file.filename}` : '',
            status: status === 'draft' ? 'draft' : 'pending'
        })

        await course.save()

        res.status(201).json({
            message: 'Course created successfully',
            course
        })

    } catch (error) {
        res.status(500).json({
            message: 'Course creation failed',
            error: error.message
        })
    }
}

// Get published courses for home page
exports.getHomeCoursesController = async (req, res) => {
    try {
        const courseList = await courses.find({ status: 'published' })
            .populate('instructor', 'username')
            .sort({ createdAt: -1 })
            .limit(4)

        res.status(200).json(courseList)

    } catch (error) {
        res.status(500).json({
            message: 'Failed to get courses',
            error: error.message
        })
    }
}

// Get all published courses
exports.getAllCoursesController = async (req, res) => {
    try {
        const { search, category, level } = req.query

        let filter = { status: 'published' }

        if (search) {
            filter.title = { $regex: search, $options: 'i' }
        }

        if (category && category !== 'All') {
            filter.category = category
        }

        if (level && level !== 'All') {
            filter.level = level
        }

        const courseList = await courses.find(filter)
            .populate('instructor', 'username')
            .sort({ createdAt: -1 })

        res.status(200).json(courseList)

    } catch (error) {
        res.status(500).json({
            message: 'Failed to get courses',
            error: error.message
        })
    }
}

// Get single course
exports.getSingleCourseController = async (req, res) => {
    try {
        const course = await courses.findById(req.params.courseId)
            .populate('instructor', 'username')

        if (!course) {
            return res.status(404).json({
                message: 'Course not found'
            })
        }

        if (course.status !== 'published' &&
            req.role !== 'admin' &&
            String(course.instructor._id) !== String(req.userId)) {
            return res.status(403).json({
                message: 'You cannot access this course'
            })
        }

        res.status(200).json(course)

    } catch (error) {
        res.status(500).json({
            message: 'Failed to get course',
            error: error.message
        })
    }
}

// Get instructor's courses
exports.getInstructorCoursesController = async (req, res) => {
    try {
        const courseList = await courses.find({
            instructor: req.userId
        }).sort({ createdAt: -1 })

        const result = await Promise.all(courseList.map(async course => {
            const studentCount = await enrollments.countDocuments({
                course: course._id
            })

            return {
                ...course.toObject(),
                studentCount
            }
        }))

        res.status(200).json(result)

    } catch (error) {
        res.status(500).json({
            message: 'Failed to get instructor courses',
            error: error.message
        })
    }
}

// Update course
exports.updateCourseController = async (req, res) => {
    try {
        const course = await courses.findById(req.params.courseId)

        if (!course) {
            return res.status(404).json({
                message: 'Course not found'
            })
        }

        if (req.role !== 'admin' &&
            String(course.instructor) !== String(req.userId)) {
            return res.status(403).json({
                message: 'You cannot update this course'
            })
        }

        const { title, description, category, level, duration, status } = req.body

        course.title = title || course.title
        course.description = description || course.description
        course.category = category || course.category
        course.level = level || course.level
        course.duration = duration || course.duration

        if (req.file) {
            course.image = `/uploads/courses/${req.file.filename}`
        }

        // Instructors can save drafts or submit for approval.
        // Only admins can publish a course.
        if (req.role === 'admin' && status) {
            course.status = status
        } else if (req.role === 'instructor' && status) {
            course.status = status === 'draft' ? 'draft' : 'pending'
        }

        await course.save()

        res.status(200).json({
            message: 'Course updated successfully',
            course
        })

    } catch (error) {
        res.status(500).json({
            message: 'Course update failed',
            error: error.message
        })
    }
}

// Delete course
exports.deleteCourseController = async (req, res) => {
    try {
        const course = await courses.findById(req.params.courseId)

        if (!course) {
            return res.status(404).json({
                message: 'Course not found'
            })
        }

        if (req.role !== 'admin' &&
            String(course.instructor) !== String(req.userId)) {
            return res.status(403).json({
                message: 'You cannot delete this course'
            })
        }

        await Promise.all([
            lessons.deleteMany({ course: course._id }),
            enrollments.deleteMany({ course: course._id }),
            quizzes.deleteMany({ course: course._id }),
            reviews.deleteMany({ course: course._id }),
            progress.deleteMany({ course: course._id }),
            certificates.deleteMany({ course: course._id })
        ])

        await course.deleteOne()

        res.status(200).json({
            message: 'Course deleted successfully'
        })

    } catch (error) {
        res.status(500).json({
            message: 'Course deletion failed',
            error: error.message
        })
    }
}

// Admin: get all courses including pending/draft/rejected
exports.getAllCoursesAdminController = async (req, res) => {
    try {
        const courseList = await courses.find()
            .populate('instructor', 'username email')
            .sort({ createdAt: -1 })

        res.status(200).json(courseList)

    } catch (error) {
        res.status(500).json({
            message: 'Failed to get admin courses',
            error: error.message
        })
    }
}

// Admin: approve or reject course
exports.updateCourseStatusController = async (req, res) => {
    try {
        const { status } = req.body

        if (!['published', 'rejected', 'pending', 'draft'].includes(status)) {
            return res.status(400).json({
                message: 'Invalid course status'
            })
        }

        const course = await courses.findByIdAndUpdate(
            req.params.courseId,
            { status },
            { returnDocument: 'after' }
        )

        if (!course) {
            return res.status(404).json({
                message: 'Course not found'
            })
        }

        res.status(200).json({
            message: 'Course status updated',
            course
        })

    } catch (error) {
        res.status(500).json({
            message: 'Failed to update course status',
            error: error.message
        })
    }
}
