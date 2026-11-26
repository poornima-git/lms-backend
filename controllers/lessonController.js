
const lessons = require('../models/lessonModel')
const courses = require('../models/courseModel')
const enrollments = require('../models/enrollmentModel')

// Add lesson
exports.addLessonController = async (req, res) => {
    try {
        const {
            course,
            title,
            description,
            lessonType,
            videoUrl,
            content,
            duration,
            module,
            order
        } = req.body

        if (!course || !title || !lessonType) {
            return res.status(400).json({
                message: 'Course, title and lesson type are required'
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
                message: 'You cannot add lessons to this course'
            })
        }

        if (existingCourse.status !== 'published') {
            return res.status(403).json({
                message: 'You can add lessons only to published courses'
            })
        }

        const lesson = new lessons({
            course,
            title,
            description,
            lessonType,
            videoUrl,
            content,
            duration,
            module,
            order,
            file: req.file ? `/uploads/lessons/${req.file.filename}` : '',
            status: 'published'
        })

        await lesson.save()

        res.status(201).json({
            message: 'Lesson added successfully',
            lesson
        })

    } catch (error) {
        res.status(500).json({
            message: 'Failed to add lesson',
            error: error.message
        })
    }
}

// Get lessons for a course
exports.getCourseLessonsController = async (req, res) => {
    try {
        const { courseId } = req.params

        const course = await courses.findById(courseId)

        if (!course) {
            return res.status(404).json({
                message: 'Course not found'
            })
        }

        // Admin can access all lessons.
        // Instructor can access their own course lessons.
        // Students must be enrolled.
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
                message: 'You cannot access these lessons'
            })
        }

        const lessonList = await lessons.find({
            course: courseId,
            status: 'published'
        }).sort({ order: 1, createdAt: 1 })

        res.status(200).json(lessonList)

    } catch (error) {
        res.status(500).json({
            message: 'Failed to get lessons',
            error: error.message
        })
    }
}

// Get one lesson
exports.getSingleLessonController = async (req, res) => {
    try {
        const lesson = await lessons.findById(req.params.lessonId)

        if (!lesson) {
            return res.status(404).json({
                message: 'Lesson not found'
            })
        }

        const course = await courses.findById(lesson.course)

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
                message: 'You cannot access this lesson'
            })
        }

        res.status(200).json(lesson)

    } catch (error) {
        res.status(500).json({
            message: 'Failed to get lesson',
            error: error.message
        })
    }
}

// Update lesson
exports.updateLessonController = async (req, res) => {
    try {
        const lesson = await lessons.findById(req.params.lessonId)

        if (!lesson) {
            return res.status(404).json({
                message: 'Lesson not found'
            })
        }

        const course = await courses.findById(lesson.course)

        if (!course || String(course.instructor) !== String(req.userId)) {
            return res.status(403).json({
                message: 'You cannot update this lesson'
            })
        }

        if (course.status !== 'published') {
            return res.status(403).json({
                message: 'You can update lessons only in published courses'
            })
        }

        const {
            title,
            description,
            lessonType,
            videoUrl,
            content,
            duration,
            module,
            order,
            status
        } = req.body

        lesson.title = title || lesson.title
        lesson.description = description || lesson.description
        lesson.lessonType = lessonType || lesson.lessonType
        lesson.videoUrl = videoUrl || lesson.videoUrl
        lesson.content = content || lesson.content
        lesson.duration = duration || lesson.duration
        lesson.module = module || lesson.module
        lesson.order = order || lesson.order

        if (['draft', 'published'].includes(status)) {
            lesson.status = status
        }

        if (req.file) {
            lesson.file = `/uploads/lessons/${req.file.filename}`
        }

        await lesson.save()

        res.status(200).json({
            message: 'Lesson updated successfully',
            lesson
        })

    } catch (error) {
        res.status(500).json({
            message: 'Lesson update failed',
            error: error.message
        })
    }
}

// Delete lesson
exports.deleteLessonController = async (req, res) => {
    try {
        const lesson = await lessons.findById(req.params.lessonId)

        if (!lesson) {
            return res.status(404).json({
                message: 'Lesson not found'
            })
        }

        const course = await courses.findById(lesson.course)

        if (!course || String(course.instructor) !== String(req.userId)) {
            return res.status(403).json({
                message: 'You cannot delete this lesson'
            })
        }

        // Only allow deletion when the course is published
        if (course.status !== 'published') {
            return res.status(403).json({
                message: 'You can delete lessons only from published courses'
            })
        }

        await lesson.deleteOne()

        res.status(200).json({
            message: 'Lesson deleted successfully'
        })

    } catch (error) {
        res.status(500).json({
            message: 'Lesson deletion failed',
            error: error.message
        })
    }
}
