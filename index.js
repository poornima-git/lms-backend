
// Import all packages
const express = require('express')
const cors = require('cors')
const path = require('path')

// Load environment variables
require('dotenv').config()

const routes = require('./routes/allRoutes')
require('./config/db')

// Create server
const server = express()

// Enable CORS
server.use(cors())

// Parse JSON
server.use(express.json())

// Serve uploaded files using an absolute path
server.use('/uploads', express.static(path.join(__dirname, 'uploads')))

// Use routes
server.use(routes)

// Global error handling
server.use((err, req, res, next) => {
    console.error(err)
    res.status(500).json({
        message: err.message || 'Internal Server Error'
    })
})

// Home route
server.get('/', (req, res) => {
    res.status(200).send(
        '<h1>Server Started and waiting for request !!!!</h1>'
    )
})

server.post('/', (req, res) => {
    res.status(200).send('Post Request')
})

// Port
const PORT = process.env.PORT || 3000

// Start server
server.listen(PORT, () => {
    console.log('Server Started.....')
})
