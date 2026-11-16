const users = require('../models/userModel')
const courses = require('../models/courseModel')
const enrollments = require('../models/enrollmentModel')
const certificates = require('../models/certificateModel')
const reviews = require('../models/reviewModel')
const bcrypt = require('bcrypt')

// Admin dashboard statistics
exports.getAdminDashboardController = async (req, res) => {
    try {
        const [
            totalUsers,
            totalStudents,
            totalInstructors,
            totalCourses,
            approvedCourses,
            pendingCourses,
            totalEnrollments,
            totalCertificates,
            totalReviews
        ] = await Promise.all([
            users.countDocuments(),
            users.countDocuments({ role: 'student' }),
            users.countDocuments({ role: 'instructor' }),
            courses.countDocuments(),
            courses.countDocuments({ status: 'published' }),
            courses.countDocuments({ status: 'pending' }),
            enrollments.countDocuments(),
            certificates.countDocuments(),
            reviews.countDocuments()
        ])

        res.status(200).json({
            totalUsers,
            totalStudents,
            totalInstructors,
            totalCourses,
            approvedCourses,
            pendingCourses,
            totalEnrollments,
            totalCertificates,
            totalReviews
        })

    } catch (error) {
        res.status(500).json({
            message: 'Failed to get dashboard statistics',
            error: error.message
        })
    }
}

// Admin: get all users
exports.getAllUsersController = async (req, res) => {
    try {
        const userList = await users.find()
            .select('-password')
            .sort({ createdAt: -1 })

        res.status(200).json(userList)

    } catch (error) {
        res.status(500).json({
            message: 'Failed to get users',
            error: error.message
        })
    }
}

// Admin: add a user
exports.adminAddUserController = async (req, res) => {
    try {
        const { username, name, email, password, role, status } = req.body

        const userName = username || name

        if (!userName || !email || !password || !role) {
            return res.status(400).json({
                message: 'Please fill all required fields'
            })
        }

        if (!['student', 'instructor', 'admin'].includes(role)) {
            return res.status(400).json({
                message: 'Invalid user role'
            })
        }

        const existingUser = await users.findOne({
            email: email.toLowerCase()
        })

        if (existingUser) {
            return res.status(409).json({
                message: 'Email already exists'
            })
        }

        const hashedPassword = await bcrypt.hash(password, 10)

        const newUser = new users({
            username: userName,
            email: email.toLowerCase(),
            password: hashedPassword,
            role,
            status: status || 'active'
        })

        await newUser.save()

        res.status(201).json({
            message: 'User added successfully',
            user: {
                _id: newUser._id,
                username: newUser.username,
                email: newUser.email,
                role: newUser.role,
                status: newUser.status
            }
        })

    } catch (error) {
        res.status(500).json({
            message: 'Failed to add user',
            error: error.message
        })
    }
}

// Admin: update user status
exports.updateUserStatusController = async (req, res) => {
    try {
        const { status } = req.body

        if (!['active', 'inactive', 'pending'].includes(status)) {
            return res.status(400).json({
                message: 'Invalid user status'
            })
        }

        const user = await users.findByIdAndUpdate(
            req.params.userId,
            { status },
            { returnDocument: 'after' }
        ).select('-password')

        if (!user) {
            return res.status(404).json({
                message: 'User not found'
            })
        }

        res.status(200).json({
            message: 'User status updated',
            user
        })

    } catch (error) {
        res.status(500).json({
            message: 'Failed to update user status',
            error: error.message
        })
    }
}

// Admin: update a user's role
exports.updateUserRoleController = async (req, res) => {
    try {
        const { role } = req.body

        if (!['student', 'instructor', 'admin'].includes(role)) {
            return res.status(400).json({
                message: 'Invalid user role'
            })
        }

        if (String(req.params.userId) === String(req.userId)) {
            return res.status(400).json({
                message: 'You cannot change your own role'
            })
        }

        const user = await users.findByIdAndUpdate(
            req.params.userId,
            { role },
            { returnDocument: 'after' }
        ).select('-password')

        if (!user) {
            return res.status(404).json({
                message: 'User not found'
            })
        }

        res.status(200).json({
            message: 'User role updated',
            user
        })

    } catch (error) {
        res.status(500).json({
            message: 'Failed to update user role',
            error: error.message
        })
    }
}

// Admin: delete user
exports.deleteUserController = async (req, res) => {
    try {
        if (String(req.params.userId) === String(req.userId)) {
            return res.status(400).json({
                message: 'You cannot delete your own account'
            })
        }

        const user = await users.findById(req.params.userId)

        if (!user) {
            return res.status(404).json({
                message: 'User not found'
            })
        }

        await user.deleteOne()

        res.status(200).json({
            message: 'User deleted successfully'
        })

    } catch (error) {
        res.status(500).json({
            message: 'Failed to delete user',
            error: error.message
        })
    }
}
