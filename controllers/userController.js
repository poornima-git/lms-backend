const users = require('../models/userModel')
const bcrypt = require('bcrypt')
const jwt = require('jsonwebtoken')

// Register
exports.registerController = async (req, res) => {
    try {
        const { username, name, email, password, role } = req.body

        const userName = username || name

        if (!userName || !email || !password) {
            return res.status(400).json({
                message: 'Please fill all required fields'
            })
        }

        const userRole = role || 'student'

        if (!['student', 'instructor'].includes(userRole)) {
            return res.status(400).json({
                message: 'Invalid registration role'
            })
        }

        const existingUser = await users.findOne({ email: email.toLowerCase() })

        if (existingUser) {
            return res.status(409).json({
                message: 'User already exists'
            })
        }

        const hashedPassword = await bcrypt.hash(password, 10)

        const newUser = new users({
            username: userName,
            email: email.toLowerCase(),
            password: hashedPassword,
            role: userRole
        })

        await newUser.save()

        const token = jwt.sign(
            {
                userMail: newUser.email,
                userId: newUser._id,
                role: newUser.role
            },
            process.env.JWTSECRET,
            { expiresIn: '7d' }
        )

        res.status(201).json({
            message: 'Registration successful',
            token,
            user: {
                _id: newUser._id,
                username: newUser.username,
                email: newUser.email,
                role: newUser.role
            }
        })

    } catch (error) {
        res.status(500).json({
            message: 'Registration failed',
            error: error.message
        })
    }
}

// Login
exports.loginController = async (req, res) => {
    try {
        const { email, password } = req.body

        if (!email || !password) {
            return res.status(400).json({
                message: 'Email and password are required'
            })
        }

        const existingUser = await users.findOne({
            email: email.toLowerCase()
        })

        if (!existingUser) {
            return res.status(404).json({
                message: 'User does not exist'
            })
        }

        if (existingUser.status !== 'active') {
            return res.status(403).json({
                message: 'Your account is not active'
            })
        }

        const isPasswordMatch = await bcrypt.compare(
            password,
            existingUser.password
        )

        if (!isPasswordMatch) {
            return res.status(401).json({
                message: 'Incorrect password'
            })
        }

        const token = jwt.sign(
            {
                userMail: existingUser.email,
                userId: existingUser._id,
                role: existingUser.role
            },
            process.env.JWTSECRET,
            { expiresIn: '7d' }
        )

        res.status(200).json({
            message: 'Login successful',
            token,
            user: {
                _id: existingUser._id,
                username: existingUser.username,
                email: existingUser.email,
                role: existingUser.role,
                picture: existingUser.picture
            }
        })

    } catch (error) {
        res.status(500).json({
            message: 'Login failed',
            error: error.message
        })
    }
}

// Get logged-in user's profile
exports.getProfileController = async (req, res) => {
    try {
        const user = await users.findById(req.userId).select('-password')

        if (!user) {
            return res.status(404).json({
                message: 'User not found'
            })
        }

        res.status(200).json(user)

    } catch (error) {
        res.status(500).json({
            message: 'Failed to get profile',
            error: error.message
        })
    }
}

// Update profile
exports.updateProfileController = async (req, res) => {
    try {
        const { username, name, phone, bio, about, password } = req.body

        const user = await users.findById(req.userId)

        if (!user) {
            return res.status(404).json({
                message: 'User not found'
            })
        }

        user.username = username || name || user.username
        user.phone = phone || user.phone
        user.bio = bio || about || user.bio

        if (password) {
            user.password = await bcrypt.hash(password, 10)
        }

        if (req.file) {
            user.picture = `/uploads/profiles/${req.file.filename}`
        }

        await user.save()

        res.status(200).json({
            message: 'Profile updated successfully',
            user: {
                _id: user._id,
                username: user.username,
                email: user.email,
                phone: user.phone,
                bio: user.bio,
                picture: user.picture,
                role: user.role
            }
        })

    } catch (error) {
        res.status(500).json({
            message: 'Profile update failed',
            error: error.message
        })
    }
}
