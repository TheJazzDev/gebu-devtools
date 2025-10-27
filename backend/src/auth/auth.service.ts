import { Injectable } from '@nestjs/common';
import { DatabaseService } from '@/database/database.service';
import { LoggerService } from '@/logger/logger.service';
import { User } from '@prisma/client';
import { JwtService } from '@nestjs/jwt';

@Injectable()
export class AuthService {
  constructor(
    private db: DatabaseService,
    private jwtService: JwtService,
    private logger: LoggerService,
  ) {
    this.logger.setContext(AuthService.name);
  }

  async findOrCreateUser(oauthUser: OAuthUser): Promise<User> {
    this.logger.log(
      `Processing OAuth login for: ${oauthUser.email} via ${oauthUser.provider}`,
    );

    try {
      // Try to find user by email first
      let user = await this.db.user.findUnique({
        where: { email: oauthUser.email },
      });

      if (!user) {
        // Create new user
        this.logger.log(`Creating new user: ${oauthUser.email}`);

        user = await this.db.user.create({
          data: {
            email: oauthUser.email,
            userName: oauthUser.userName,
            firstName: oauthUser.firstName ?? '',
            lastName: oauthUser.lastName ?? '',
            avatar: oauthUser.avatar ?? '',
            googleId: oauthUser.googleId,
            githubId: oauthUser.githubId,
            lastLogin: new Date(),
          },
        });

        this.logger.log(`New user created successfully: ${user.id}`);
      } else {
        // Update existing user (link OAuth provider)
        this.logger.log(`Existing user found: ${user.id}, updating login info`);

        user = await this.db.user.update({
          where: { id: user.id },
          data: {
            userName: oauthUser.userName || user.userName,
            avatar: oauthUser.avatar || user.avatar,
            googleId: oauthUser.googleId || user.googleId,
            githubId: oauthUser.githubId || user.githubId,
            lastLogin: new Date(),
          },
        });

        this.logger.log(`User login updated: ${user.id}`);
      }

      return user;
    } catch (error) {
      this.logger.error(
        `Failed to process OAuth user ${oauthUser.email}: ${error.message}`,
        error.stack,
      );
      throw error;
    }
  }

  generateJwt(user: User): string {
    this.logger.log(`Generating JWT token for user: ${user.id}`);

    const payload: JwtPayload = {
      sub: user.id,
      email: user.email,
    };

    const token = this.jwtService.sign(payload);

    this.logger.log(`JWT token generated for user: ${user.id}`);

    return token;
  }

  generateRefreshToken(user: User): string {
    this.logger.log(`Generating refresh token for user: ${user.id}`);

    const payload: JwtPayload = {
      sub: user.id,
      email: user.email,
    };

    const refreshToken = this.jwtService.sign(payload, {
      expiresIn: '7d',
    });

    this.logger.log(`Refresh token generated for user: ${user.id}`);

    return refreshToken;
  }

  async verifyJwt(token: string): Promise<JwtPayload> {
    try {
      const payload = this.jwtService.verify(token);

      return payload;
    } catch (error) {
      this.logger.warn(`JWT verification failed: ${error.message}`);
      throw error;
    }
  }
}
