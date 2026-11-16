
const mongoose = require('mongoose')
const certificates = require('../models/certificateModel')

// Get logged-in student's certificates
exports.getMyCertificatesController = async (req, res) => {
    try {

        const certificateList = await certificates.find({
            student: req.userId,
            status: 'issued'
        })
        .populate('course', 'title image')
        .populate('student', 'username')
        .sort({ issueDate: -1 })

        res.status(200).json(certificateList)

    } catch (error) {
        res.status(500).json({
            message: 'Failed to get certificates',
            error: error.message
        })
    }
}


// Get one certificate
exports.getSingleCertificateController = async (req, res) => {
    try {

        const { certificateId } = req.params

        // Validate MongoDB ID
        if (!mongoose.Types.ObjectId.isValid(certificateId)) {
            return res.status(400).json({
                message: 'Invalid certificate ID'
            })
        }

        const certificate = await certificates.findOne({
            _id: certificateId,
            student: req.userId,
            status: 'issued'
        })
        .populate('course', 'title')
        .populate('student', 'username')

        if (!certificate) {
            return res.status(404).json({
                message: 'Certificate not found'
            })
        }

        res.status(200).json(certificate)

    } catch (error) {
        res.status(500).json({
            message: 'Failed to get certificate',
            error: error.message
        })
    }
}


// Admin: get all certificates
exports.getAllCertificatesAdminController = async (req, res) => {
    try {

        const certificateList = await certificates.find()
            .populate('student', 'username email')
            .populate('course', 'title')
            .sort({ issueDate: -1 })

        res.status(200).json(certificateList)

    } catch (error) {
        res.status(500).json({
            message: 'Failed to get all certificates',
            error: error.message
        })
    }
}


// Admin: update certificate status
exports.updateCertificateStatusController = async (req, res) => {
    try {

        const { certificateId } = req.params
        const { status } = req.body

        // Validate MongoDB ID
        if (!mongoose.Types.ObjectId.isValid(certificateId)) {
            return res.status(400).json({
                message: 'Invalid certificate ID'
            })
        }

        // Validate status
        if (!['pending', 'issued'].includes(status)) {
            return res.status(400).json({
                message: 'Invalid certificate status'
            })
        }

        const certificate = await certificates.findByIdAndUpdate(
            certificateId,
            { status },
            { new: true, runValidators: true }
        )

        if (!certificate) {
            return res.status(404).json({
                message: 'Certificate not found'
            })
        }

        res.status(200).json({
            message: 'Certificate status updated',
            certificate
        })

    } catch (error) {
        res.status(500).json({
            message: 'Failed to update certificate status',
            error: error.message
        })
    }
}
