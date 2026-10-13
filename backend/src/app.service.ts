import { Injectable } from '@nestjs/common'

@Injectable()
export class AppService {
  getInfo() {
    return {
      name: 'JakieSzanse API',
      version: '0.1.0',
      description: 'API dla platformy jakieszanse.pl',
      docs: '/api/v1/docs',
    }
  }
}
