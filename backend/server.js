require('dotenv').config()
const mongoose = require('mongoose')
const app = require('./app')

const port = process.env.PORT || 5000

async function start() {
    await mongoose.connect(process.env.MONGODB_URI)
    console.log('MongoDB connected')

    app.listen(port, () => {
        console.log(`Server running on port ${port}`)
    })
}

start().catch((error) => {
    console.error('Failed to start:', error.message)
    process.exit(1)
})