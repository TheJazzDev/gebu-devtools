declare global {
  interface OAuthUser {
    provider: 'google' | 'github';
    email: string;
    firstName?: string;
    lastName?: string;
    userName: string;
    avatar?: string;
    googleId?: string;
    githubId?: string;
  }

  export interface JwtPayload {
    sub: string; // user id
    email: string;
    iat?: number;
    exp?: number;
  }
}

export {};
