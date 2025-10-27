import { Injectable } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { Strategy, StrategyOptions } from 'passport-github2';

@Injectable()
export class GithubStrategy extends PassportStrategy(Strategy, 'github') {
  constructor() {
    super({
      clientID: process.env.GITHUB_CLIENT_ID,
      clientSecret: process.env.GITHUB_CLIENT_SECRET,
      callbackURL: process.env.GITHUB_CALLBACK_URL,
      scope: ['user:email'],
    } as StrategyOptions);
  }

  async validate(accessToken: string, refreshToken: string, profile: any) {
    const { username, emails, photos } = profile;

    return {
      provider: 'github',
      githubId: profile.id,
      email: emails?.[0]?.value,
      userName: username || profile.displayName,
      avatar: photos?.[0]?.value,
      accessToken,
    };
  }
}
