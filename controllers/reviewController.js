const reviews = require('../models/reviewModel')
const courses = require('../models/courseModel')
const enrollments = require('../models/enrollmentModel')

// Update course rating
const updateCourseRating = async (courseId) => {
    const approvedReviews = await reviews.find({
        course: courseId,
        status: 'approved'
    })

    const totalReviews = approvedReviews.length

    const averageRating = totalReviews > 0
        ? approvedReviews.reduce((total, review) => {
            return total + review.rating
        }, 0) / totalReviews
        : 0

    await courses.findByIdAndUpdate(courseId, {
        rating: Number(averageRating.toFixed(1)),
        totalReviews
    })
}

// Add review
exports.addReviewController = async (req, res) => {
    try {
        const { course, rating, comment } = req.body

        if (!course || !rating) {
            return res.status(400).json({
                message: 'Course and rating are required'
            })
        }

        if (Number(rating) < 1 || Number(rating) > 5) {
            return res.status(400).json({
                message: 'Rating must be between 1 and 5'
            })
        }

        const enrollment = await enrollments.findOne({
            student: req.userId,
            course
        })

        if (!enrollment) {
            return res.status(403).json({
                message: 'You must enroll in this course before reviewing it'
            })
        }

        const existingReview = await reviews.findOne({
            student: req.userId,
            course
        })

        if (existingReview) {
            return res.status(409).json({
                message: 'You have already reviewed this course'
            })
        }

        const review = new reviews({
            student: req.userId,
            course,
            rating: Number(rating),
            comment
        })

        await review.save()
        await updateCourseRating(course)

        res.status(201).json({
            message: 'Review added successfully',
            review
        })

    } catch (error) {
        res.status(500).json({
            message: 'Failed to add review',
            error: error.message
        })
    }
}

// Get approved reviews for a course
exports.getCourseReviewsController = async (req, res) => {
    try {
        const reviewList = await reviews.find({
            course: req.params.courseId,
            status: 'approved'
        })
        .populate('student', 'username picture')
        .sort({ createdAt: -1 })

        res.status(200).json(reviewList)

    } catch (error) {
        res.status(500).json({
            message: 'Failed to get reviews',
            error: error.message
        })
    }
}

// Get instructor's course reviews
exports.getInstructorReviewsController = async (req, res) => {
    try {
        const instructorCourses = await courses.find({
            instructor: req.userId
        }).select('_id')

        const courseIds = instructorCourses.map(course => course._id)

        const reviewList = await reviews.find({
            course: { $in: courseIds }
        })
        .populate('student', 'username picture')
        .populate('course', 'title')
        .sort({ createdAt: -1 })

        res.status(200).json(reviewList)

    } catch (error) {
        res.status(500).json({
            message: 'Failed to get instructor reviews',
            error: error.message
        })
    }
}

// Update own review
exports.updateReviewController = async (req, res) => {
    try {
        const { rating, comment } = req.body

        const review = await reviews.findOne({
            _id: req.params.reviewId,
            student: req.userId
        })

        if (!review) {
            return res.status(404).json({
                message: 'Review not found'
            })
        }

        if (rating !== undefined) {
            if (Number(rating) < 1 || Number(rating) > 5) {
                return res.status(400).json({
                    message: 'Rating must be between 1 and 5'
                })
            }

            review.rating = Number(rating)
        }

        if (comment !== undefined) {
            review.comment = comment
        }

        await review.save()
        await updateCourseRating(review.course)

        res.status(200).json({
            message: 'Review updated successfully',
            review
        })

    } catch (error) {
        res.status(500).json({
            message: 'Review update failed',
            error: error.message
        })
    }
}

// Delete own review
exports.deleteReviewController = async (req, res) => {
    try {
        const review = await reviews.findOne({
            _id: req.params.reviewId,
            student: req.userId
        })

        if (!review) {
            return res.status(404).json({
                message: 'Review not found'
            })
        }

        const courseId = review.course

        await review.deleteOne()
        await updateCourseRating(courseId)

        res.status(200).json({
            message: 'Review deleted successfully'
        })

    } catch (error) {
        res.status(500).json({
            message: 'Review deletion failed',
            error: error.message
        })
    }
}

// Admin: get all reviews
exports.getAllReviewsAdminController = async (req, res) => {
    try {
        const reviewList = await reviews.find()
            .populate('student', 'username email')
            .populate('course', 'title')
            .sort({ createdAt: -1 })

        res.status(200).json(reviewList)

    } catch (error) {
        res.status(500).json({
            message: 'Failed to get all reviews',
            error: error.message
        })
    }
}

// Admin: change review status
exports.updateReviewStatusController = async (req, res) => {
    try {
        const { status } = req.body

        if (!['approved', 'reported', 'hidden'].includes(status)) {
            return res.status(400).json({
                message: 'Invalid review status'
            })
        }

        const review = await reviews.findByIdAndUpdate(
            req.params.reviewId,
            { status },
            { returnDocument: 'after' }
        )

        if (!review) {
            return res.status(404).json({
                message: 'Review not found'
            })
        }

        await updateCourseRating(review.course)

        res.status(200).json({
            message: 'Review status updated',
            review
        })

    } catch (error) {
        res.status(500).json({
            message: 'Failed to update review status',
            error: error.message
        })
    }
}
