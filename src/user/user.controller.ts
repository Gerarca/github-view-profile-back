import { Controller, Get, Param } from '@nestjs/common';
import { UserService, GithubUserProfile } from './user.service';

@Controller('user')
export class UserController {
  constructor(private readonly userService: UserService) {}

  @Get(':username')
  async getUser(
    @Param('username') username: string,
  ): Promise<GithubUserProfile> {
    return this.userService.getGithubProfile(username);
  }
}
