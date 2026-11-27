import { Injectable, Logger } from '@nestjs/common'
import { ConfigService } from '@nestjs/config'
import * as nodemailer from 'nodemailer'
import type { Transporter } from 'nodemailer'

export interface MailMessage {
  to: string
  subject: string
  text: string
  html?: string
}

/**
 * Thin wrapper over nodemailer. In production mail goes through a real SMTP relay; in this
 * workspace SMTP_HOST points at Mailpit, which captures mail instead of delivering it.
 */
@Injectable()
export class MailService {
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
      })
    } else {
      this.transporter = null
      this.logger.warn('SMTP_HOST not set — outgoing mail is disabled')
    }
  }

  async send(message: MailMessage): Promise<void> {
    if (!this.transporter) {
      this.logger.log(`[mail not sent] to=${message.to} subject=${message.subject}`)
      return
    }
    const from = process.env.SMTP_FROM || 'jakieszanse <no-reply@jakieszanse.pl>'
    try {
      await this.transporter.sendMail({ from, ...message })
    } catch (error) {
      this.logger.error(`Failed to send mail to ${message.to}: ${(error as Error).message}`)
      throw error
    }
  }
}
