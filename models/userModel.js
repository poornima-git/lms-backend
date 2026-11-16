const mongoose = require('mongoose')

const userSchema = new mongoose.Schema({

    username: {
        type: String,
        required: true
    },

    email: {
        type: String,
        required: true,
        unique: true,
        lowercase: true,
        trim: true
    },

    password: {
        type: String,
        required: true
    },

    picture: {
        type: String,
        default: ""
    },

    bio: {
        type: String,
        default: ""
    },

    phone: {
        type: String,
        default: ""
    },

    role: {
        type: String,
        enum: ['student', 'instructor', 'admin'],
        default: 'student'
    },

    status: {
        type: String,
        enum: ['active', 'inactive', 'pending'],
        default: 'active'
    }

}, { timestamps: true })

const users = mongoose.model('users', userSchema)

module.exports = users