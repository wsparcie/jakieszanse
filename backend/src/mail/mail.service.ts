import { Injectable, Logger, OnModuleInit } from '@nestjs/common'
import { ConfigService } from '@nestjs/config'
import * as nodemailer from 'nodemailer'
import type { Transporter } from 'nodemailer'

export interface MailMessage {
  to: string
  subject: string
  text: string
  html?: string
}

@Injectable()
export class MailService implements OnModuleInit {
  private readonly logger = new Logger(MailService.name)
  private readonly transporter: Transporter | null

  constructor(config: ConfigService) {
    const host = config.get<string>('SMTP_HOST')
    if (host) {
      this.transporter = nodemailer.createTransport({
        host,
        port: parseInt(config.get<string>('SMTP_PORT') ?? '587', 10),
        secure: config.get<string>('SMTP_SECURE') === 'true',
        auth:
          config.get<string>('SMTP_USER') && config.get<string>('SMTP_PASSWORD')
            ? {
                user: config.get<string>('SMTP_USER'),
                pass: config.get<string>('SMTP_PASSWORD'),
              }
            : undefined,
        connectionTimeout: 10_000,
        greetingTimeout: 10_000,
        socketTimeout: 15_000,
      })
    } else {
      this.transporter = null
      this.logger.warn('SMTP_HOST not set, outgoing mail is disabled')
    }
  }

  async onModuleInit() {
    if (!this.transporter) return
    try {
      await this.transporter.verify()
      this.logger.log('SMTP relay is reachable')
    } catch (error) {
      this.logger.error(
        `SMTP relay is not reachable, e-mail verification and password reset will fail: ${(error as Error).message}`,
      )
    }
  }

  async send(message: MailMessage): Promise<void> {
    if (!this.transporter) {
      // Never log the message body: verification/reset mails contain single-use tokens,
      // and a token in the logs is an account-takeover primitive. Log metadata only.
      if (process.env.NODE_ENV === 'production') {
        this.logger.warn(`[mail not sent] subject=${message.subject}`)
      } else {
        this.logger.log(
          `[mail not sent] to=${message.to} subject=${message.subject} (body not logged; set SMTP_HOST to capture it in Mailpit)`,
        )
      }
      return
    }
    const from = process.env.SMTP_FROM || 'jakieszanse <no-reply@jakieszanse.pl>'
    try {
      await this.transporter.sendMail({ from, ...message })
    } catch (error) {
      this.logger.error(`Failed to send mail: ${(error as Error).message}`)
      throw error
    }
  }
}
