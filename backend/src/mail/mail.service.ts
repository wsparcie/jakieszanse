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

/**
 * Thin wrapper over nodemailer. In production mail goes through a real SMTP relay; in this
 * workspace SMTP_HOST points at Mailpit, which captures mail instead of delivering it.
 */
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
        // Don't let an unreachable relay hold up startup for minutes.
        connectionTimeout: 10_000,
        greetingTimeout: 10_000,
        socketTimeout: 15_000,
      })
    } else {
      this.transporter = null
      this.logger.warn('SMTP_HOST not set — outgoing mail is disabled')
    }
  }

  /** Surfaces a broken relay at boot instead of only when the first user registers. */
  async onModuleInit() {
    if (!this.transporter) return
    try {
      await this.transporter.verify()
      this.logger.log('SMTP relay is reachable')
    } catch (error) {
      this.logger.error(
        `SMTP relay is not reachable — e-mail verification and password reset will fail: ${(error as Error).message}`,
      )
    }
  }

  async send(message: MailMessage): Promise<void> {
    if (!this.transporter) {
      // No relay is normal in local development. Log the body so verification/reset links
      // are still reachable, but never put message contents (and tokens) in production logs.
      if (process.env.NODE_ENV === 'production') {
        this.logger.warn(`[mail not sent] to=${message.to} subject=${message.subject}`)
      } else {
        this.logger.log(`[mail not sent] to=${message.to} subject=${message.subject}\n${message.text}`)
      }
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
