import {
  Body,
  Controller,
  Get,
  Post,
  Req,
  Res,
  UnauthorizedException,
  UseGuards,
} from '@nestjs/common';
import { GoogleAuthGuard } from './guards/google-auth.guard';
import { AuthService } from './auth.service';
import { DatabaseService } from '@/database/database.service';
import { type Response, type Request } from 'express';
import { GithubAuthGuard } from './guards/github-auth.guard';

@Controller('auth')
export class AuthController {
  constructor(
    private db: DatabaseService,
    private authService: AuthService,
  ) {}

  // ===== SHARED CALLBACK HANDLER =====
  private async handleOAuthCallback(req: Request, res: Response) {
    const oauthUser = req.user as any;

    // Save/update user
    const user = await this.authService.findOrCreateUser(oauthUser);

    // Generate tokens
    const accessToken = this.authService.generateJwt(user);
    const refreshToken = this.authService.generateRefreshToken(user);

    // Redirect to frontend with tokens
    res.cookie('accessToken', accessToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 15 * 60 * 1000,
    });

    res.cookie('refreshToken', refreshToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 7 * 24 * 60 * 60 * 1000,
    });

    res.redirect(process.env.FRONTEND_URL!);
  }

  // ===== GOOGLE OAUTH =====
  @Get('google/login')
  @UseGuards(GoogleAuthGuard)
  handleGoogleLogin() {
    return { message: 'Redirecting to Google...' };
  }

  @Get('google/redirect')
  @UseGuards(GoogleAuthGuard)
  async handleGoogleRedirect(@Req() req: Request, @Res() res: Response) {
    return this.handleOAuthCallback(req, res);
  }

  // ===== GITHUB OAUTH =====
  @Get('github/login')
  @UseGuards(GithubAuthGuard)
  handleGithubLogin() {
    return { message: 'Redirecting to GitHub...' };
  }

  @Get('github/redirect')
  @UseGuards(GithubAuthGuard)
  async handleGithubRedirect(@Req() req: Request, @Res() res: Response) {
    return this.handleOAuthCallback(req, res);
  }

  @Get('verify')
  async verify(@Req() req: Request) {
    const authHeader = req.headers['authorization'];
    const token = authHeader?.split(' ')[1];

    if (!token) {
      return { valid: false };
    }

    try {
      const payload = await this.authService.verifyJwt(token);
      return { valid: true, user: payload };
    } catch {
      return { valid: false };
    }
  }

  @Post('refresh')
  async refresh(@Body('refreshToken') refreshToken: string) {
    try {
      const payload = await this.authService.verifyJwt(refreshToken);
      const user = await this.db.user.findUnique({
        where: { id: payload.sub },
      });

      if (!user) {
        throw new UnauthorizedException('User not found');
      }

      const newAccessToken = this.authService.generateJwt(user);

      return { accessToken: newAccessToken };
    } catch {
      throw new UnauthorizedException('Invalid refresh token');
    }
  }
}
