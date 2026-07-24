import {
  Injectable,
  NotFoundException,
  HttpException,
  HttpStatus,
} from '@nestjs/common';
import axios, { AxiosError } from 'axios';

export interface GithubUserProfile {
  username: string;
  name: string | null;
  bio: string | null;
  avatarUrl: string;
  htmlUrl: string;
  location: string | null;
  company: string | null;
  blog: string | null;
  twitterUsername: string | null;
  publicRepos: number;
  publicGists: number;
  followers: number;
  following: number;
  createdAt: string;
  updatedAt: string;
}

@Injectable()
export class UserService {
  private readonly githubApiUrl = 'https://api.github.com';

  async getGithubProfile(username: string): Promise<GithubUserProfile> {
    try {
      const headers: Record<string, string> = {
        Accept: 'application/vnd.github+json',
        'User-Agent': 'github-profile-app',
      };

      if (process.env.GITHUB_TOKEN) {
        headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;
      }

      const { data } = await axios.get(
        `${this.githubApiUrl}/users/${username}`,
        { headers },
      );

      return {
        username: data.login,
        name: data.name,
        bio: data.bio,
        avatarUrl: data.avatar_url,
        htmlUrl: data.html_url,
        location: data.location,
        company: data.company,
        blog: data.blog,
        twitterUsername: data.twitter_username,
        publicRepos: data.public_repos,
        publicGists: data.public_gists,
        followers: data.followers,
        following: data.following,
        createdAt: data.created_at,
        updatedAt: data.updated_at,
      };
    } catch (error) {
      const axiosError = error as AxiosError;

      if (axiosError.response?.status === 404) {
        throw new NotFoundException(
          `El usuario de GitHub "${username}" no existe`,
        );
      }

      if (axiosError.response?.status === 403) {
        throw new HttpException(
          'Límite de peticiones a la API de GitHub excedido, intentá más tarde',
          HttpStatus.TOO_MANY_REQUESTS,
        );
      }

      throw new HttpException(
        'Error al consultar la API de GitHub',
        HttpStatus.BAD_GATEWAY,
      );
    }
  }
}
