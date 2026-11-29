import {
  Controller,
  Get,
  Post,
  Delete,
  Param,
  Body,
  UseGuards,
  Request,
} from '@nestjs/common'
import { UsersService } from './users.service'
import { JwtAuthGuard } from '../auth/jwt-auth.guard'
import { SaveMaturaScoreDto } from '../matura/dto/matura-score.dto'
import { ParseInt32Pipe } from '../common/parse-int32.pipe'

@Controller('users')
@UseGuards(JwtAuthGuard)
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Get('me')
  getProfile(@Request() req: any) {
    return this.usersService.findById(req.user.userId)
  }

  @Post('me/universities/:id')
  saveUniversity(@Request() req: any, @Param('id', ParseInt32Pipe) id: number) {
    return this.usersService.saveUniversity(req.user.userId, id)
  }

  @Delete('me/universities/:id')
  unsaveUniversity(@Request() req: any, @Param('id', ParseInt32Pipe) id: number) {
    return this.usersService.unsaveUniversity(req.user.userId, id)
  }

  @Post('me/fields/:id')
  saveField(@Request() req: any, @Param('id', ParseInt32Pipe) id: number) {
    return this.usersService.saveField(req.user.userId, id)
  }

  @Delete('me/fields/:id')
  unsaveField(@Request() req: any, @Param('id', ParseInt32Pipe) id: number) {
    return this.usersService.unsaveField(req.user.userId, id)
  }

  @Post('me/matura-scores')
  upsertMaturaScore(@Request() req: any, @Body() body: SaveMaturaScoreDto) {
    return this.usersService.upsertMaturaScore(req.user.userId, body)
  }

  @Delete('me/matura-scores/:id')
  deleteMaturaScore(@Request() req: any, @Param('id', ParseInt32Pipe) id: number) {
    return this.usersService.deleteMaturaScore(req.user.userId, id)
  }

  /** The user's own data as JSON: profile, saved items and matura scores. */
  @Get('me/export')
  exportData(@Request() req: any) {
    return this.usersService.findById(req.user.userId)
  }

  /** Deletes the account and, via cascade, all saved items and matura scores. */
  @Delete('me')
  deleteAccount(@Request() req: any) {
    return this.usersService.deleteAccount(req.user.userId)
  }
}
