const nodemailer = require('nodemailer')

async function sendVerificationEmail(to, code) {
    if (!process.env.EMAIL_USER || !process.env.EMAIL_PASS) {
        console.log(`[email not configured] verification code for ${to}: ${code}`)
        return
    }
    const transporter = nodemailer.createTransport({
        service: 'gmail',
        auth: { user: process.env.EMAIL_USER, pass: process.env.EMAIL_PASS }
    })
    await transporter.sendMail({
        from: `"Reddit Clone" <${process.env.EMAIL_USER}>`,
        to,
        subject: 'Verify your email',
        text: `Your Reddit verification code is ${code}. It expires in 15 minutes.`
    })
}

module.exports = { sendVerificationEmail }
