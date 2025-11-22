import dotenv from 'dotenv'
import nodemailer from 'nodemailer'
import path from 'path'

// обязательно укажи путь, т.к. mail-service глубже
dotenv.config()

console.log(
  'MailService env check:',
  process.env.GMAIL_USERNAME,
  process.env.GMAIL_PASSWORD ?  process.env.GMAIL_PASSWORD : 'нет пароля'
)

class MailService {
    constructor() {
        const user = process.env.GMAIL_USERNAME
        const pass = process.env.GMAIL_PASSWORD

        if (!user || !pass) {
            console.warn('GMAIL credentials missing — mailer disabled')
            this.transporter = null
            return
        }

        this.transporter = nodemailer.createTransport({
            host: 'smtp.mail.ru',  // Mail.ru SMTP
            port: 465,             // SSL порт
            secure: true,          // SSL
            auth: { user, pass }
        })
    }

    async sendMailMessage(to, link) {
        if (!this.transporter) {
            console.warn('Skipping sendMailMessage — transporter not configured for', to)
            return
        }
        try {
            await this.transporter.sendMail({
                from: process.env.GMAIL_USERNAME,
                to,
                subject: 'Активация аккаунта ' + (process.env.API_URL || ''),
                html: `<div>
                        <h1>Я люблю Алинку жаным соскучился сино </h1>
                        <a href="${link}">${link}</a>
                       </div>`
            })
            console.log('Письмо отправлено на', to)
        } catch (err) {
            console.error('sendMailMessage error:', err)
        }
    }
}

export default new MailService()
