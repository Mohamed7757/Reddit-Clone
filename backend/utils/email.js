const nodemailer = require('nodemailer')

function buildMessage(code) {
    return {
        subject: 'Verify your email',
        text: `Your Reddit verification code is ${code}. It expires in 15 minutes.`
    }
}

async function sendWithBrevo(to, code) {
    const { subject, text } = buildMessage(code)
    const response = await fetch('https://api.brevo.com/v3/smtp/email', {
        method: 'POST',
        headers: {
            'api-key': process.env.BREVO_API_KEY,
            'content-type': 'application/json',
            accept: 'application/json'
        },
        body: JSON.stringify({
            sender: { name: 'Reddit Clone', email: process.env.EMAIL_USER },
            to: [{ email: to }],
            subject,
            textContent: text
        }),
        signal: AbortSignal.timeout(10000)
    })
    if (!response.ok) {
        throw new Error(`Brevo ${response.status}: ${await response.text()}`)
    }
}

async function sendWithGmail(to, code) {
    const { subject, text } = buildMessage(code)
    const transporter = nodemailer.createTransport({
        service: 'gmail',
        auth: { user: process.env.EMAIL_USER, pass: process.env.EMAIL_PASS },
        connectionTimeout: 10000,
        greetingTimeout: 10000,
        socketTimeout: 15000
    })
    await transporter.sendMail({
        from: `"Reddit Clone" <${process.env.EMAIL_USER}>`,
        to,
        subject,
        text
    })
}

async function sendVerificationEmail(to, code) {
    const useBrevo = process.env.BREVO_API_KEY && process.env.EMAIL_USER
    const useGmail = process.env.EMAIL_USER && process.env.EMAIL_PASS
    if (!useBrevo && !useGmail) {
        console.log(`[email not configured] verification code for ${to}: ${code}`)
        return
    }
    try {
        if (useBrevo) {
            await sendWithBrevo(to, code)
        } else {
            await sendWithGmail(to, code)
        }
        console.log(`[email sent] verification code to ${to}`)
    } catch (error) {
        console.error(`[email failed: ${error.message}] verification code for ${to}: ${code}`)
    }
}

module.exports = { sendVerificationEmail }
