import dotenv from 'dotenv'
import nodemailer from 'nodemailer'

// обязательно укажи путь, т.к. mail-service глубже
dotenv.config()

console.log(
  'MailService env check:',
  process.env.GMAIL_USERNAME,
  process.env.GMAIL_PASSWORD ? process.env.GMAIL_PASSWORD : 'нет пароля',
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
      host: 'smtp.mail.ru', // Mail.ru SMTP
      port: 465, // SSL порт
      secure: true, // SSL
      auth: { user, pass },
    })
  }

  async sendMailMessage(to, link) {
    if (!this.transporter) {
      console.warn(
        'Skipping sendMailMessage — transporter not configured for',
        to,
      )
      return
    }
    try {
      // Добавляем таймаут 10 секунд для отправки письма
      const mailPromise = this.transporter.sendMail({
        from: process.env.GMAIL_USERNAME,
        to,
        subject: 'Активация аккаунта ' + (process.env.API_URL || ''),
        html: `<div>
                        <h1>Перейдите по ссылки и активируйте аккаунт</h1>
                        <a href="${link}">${link}</a>
                       </div>`,
      })

      await Promise.race([
        mailPromise,
        new Promise((_, reject) =>
          setTimeout(() => reject(new Error('Mail timeout')), 10000),
        ),
      ])

      console.log('Письмо отправлено на', to)
    } catch (err) {
      console.error('sendMailMessage error:', err)
      throw err // Пробрасываем ошибку для обработки в user-service
    }
  }
}

export default new MailService()
