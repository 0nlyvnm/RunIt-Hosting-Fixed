import type { Express, Request, Response, NextFunction } from "express";
import { storage } from "./storage";

const GITHUB_CLIENT_ID = "Ov23liS3sufcTMieE8an";
const GITHUB_CLIENT_SECRET = "73a75212ff0dee5e61b48eb563d02c2d85bd1a18";
const GITHUB_CALLBACK_URL = "https://runit.qzz.io/auth/github/callback";

export interface GitHubUser {
  id: string;
  login: string;
  email: string | null;
  avatar_url: string;
}

export async function exchangeCodeForToken(code: string): Promise<string> {
  const response = await fetch('https://github.com/login/oauth/access_token', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Accept': 'application/json',
    },
    body: JSON.stringify({
      client_id: GITHUB_CLIENT_ID,
      client_secret: GITHUB_CLIENT_SECRET,
      code,
      redirect_uri: GITHUB_CALLBACK_URL,
    }),
  });

  const data = await response.json();
  if (data.error) {
    throw new Error(data.error_description || 'Failed to exchange code for token');
  }

  return data.access_token;
}

export async function getGitHubUser(accessToken: string): Promise<GitHubUser> {
  const response = await fetch('https://api.github.com/user', {
    headers: {
      'Authorization': `Bearer ${accessToken}`,
      'Accept': 'application/json',
    },
  });

  if (!response.ok) {
    throw new Error('Failed to fetch GitHub user');
  }

  const userData = await response.json();
  return {
    id: String(userData.id),
    login: userData.login,
    email: userData.email,
    avatar_url: userData.avatar_url,
  };
}

export function requireAuth(req: Request, res: Response, next: NextFunction) {
  if (!req.session?.userId) {
    return res.status(401).json({ message: 'Unauthorized' });
  }
  next();
}

export function setupAuthRoutes(app: Express) {
  app.get('/auth/github', (req, res) => {
    const githubAuthUrl = `https://github.com/login/oauth/authorize?client_id=${GITHUB_CLIENT_ID}&redirect_uri=${encodeURIComponent(GITHUB_CALLBACK_URL)}&scope=user:email`;
    res.redirect(githubAuthUrl);
  });

  app.get('/auth/github/login', (req, res) => {
    const githubAuthUrl = `https://github.com/login/oauth/authorize?client_id=${GITHUB_CLIENT_ID}&redirect_uri=${encodeURIComponent(GITHUB_CALLBACK_URL)}&scope=user:email`;
    res.redirect(githubAuthUrl);
  });

  app.get('/auth/github/callback', async (req, res) => {
    const { code } = req.query;

    if (!code || typeof code !== 'string') {
      return res.redirect('/?error=no_code');
    }

    try {
      const accessToken = await exchangeCodeForToken(code);
      const githubUser = await getGitHubUser(accessToken);

      let user = await storage.getUserByGithubId(githubUser.id);

      if (!user) {
        user = await storage.createUser({
          githubId: githubUser.id,
          username: githubUser.login,
          email: githubUser.email,
          avatarUrl: githubUser.avatar_url,
          accessToken,
        });
      } else {
        await storage.updateUserAccessToken(githubUser.id, accessToken);
      }

      req.session!.userId = user.id;
      res.redirect('/dashboard');
    } catch (error) {
      console.error('GitHub OAuth error:', error);
      res.redirect('/?error=auth_failed');
    }
  });
}
