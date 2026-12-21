require('dotenv').config()

const mongoose = require('mongoose')
const app = require('./app')

const port = process.env.PORT || 5000

async function start() {
    try {
        await mongoose.connect(process.env.MONGODB_URI)

        console.log('MongoDB connected successfully')

        for (const model of Object.values(mongoose.models)) {
            try {
                await model.createIndexes()
            } catch (error) {
                console.error(`Index setup failed for ${model.modelName}:`, error.message)
            }
        }
        console.log('Indexes ready')

        app.listen(port, () => {
            console.log(`Server running on port ${port}`)
        })

    } catch (error) {
        console.error('Database connection failed:', error.message)
    }
}

start()