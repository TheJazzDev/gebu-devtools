import {
  Controller,
  Get,
  Patch,
  Delete,
  Body,
  UseGuards,
  Req,
} from '@nestjs/common';
import { type Request } from 'express';
import { JwtAuthGuard } from '@/auth/guards/jwt-auth.guard';
import { UsersService } from './users.service';

@Controller('users')
@UseGuards(JwtAuthGuard)
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  // Get current user profile
  @Get('me')
  getCurrentUser(@Req() req: Request) {
    return req.user;
  }

  // Update current user profile
  @Patch('me')
  updateProfile(@Body() updateDto: { userName?: string }, @Req() req: Request) {
    const user = req.user as any;
    return this.usersService.update(user.id, updateDto);
  }

  // Delete account
  @Delete('me')
  deleteAccount(@Req() req: Request) {
    const user = req.user as any;
    return this.usersService.remove(user.id);
  }

  // Get user stats (optional)
  @Get('me/stats')
  getStats(@Req() req: Request) {
    const user = req.user as any;
    return this.usersService.getStats(user.id);
  }
}