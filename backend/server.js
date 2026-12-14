require('dotenv').config()

const mongoose = require('mongoose')
const app = require('./app')

const port = process.env.PORT || 5000

async function start() {
    try {
        await mongoose.connect(process.env.MONGODB_URI)

        console.log('MongoDB connected successfully')

        app.listen(port, () => {
            console.log(`Server running on port ${port}`)
        })

    } catch (error) {
        console.error('Database connection failed:', error.message)
    }
}

start()