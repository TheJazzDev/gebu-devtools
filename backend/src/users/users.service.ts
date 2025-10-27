import { DatabaseService } from '@/database/database.service';
import { LoggerService } from '@/logger/logger.service';
import { Injectable, NotFoundException } from '@nestjs/common';
import { Prisma } from '@prisma/client';

@Injectable()
export class UsersService {
  constructor(
    private readonly db: DatabaseService,
    private readonly logger: LoggerService,
  ) {
    this.logger.setContext(UsersService.name);
  }

  // Find user by ID (used by JWT strategy)
  async findOne(id: string) {
    const user = await this.db.user.findUnique({
      where: { id },
      select: {
        id: true,
        email: true,
        userName: true,
        avatar: true,
        googleId: true,
        githubId: true,
        createdAt: true,
        lastLogin: true,
      },
    });

    if (!user) {
      this.logger.warn(`User not found: ${id}`);
      throw new NotFoundException('User not found');
    }

    return user;
  }

  // Update user profile
  async update(id: string, updateDto: Prisma.UserUpdateInput) {
    try {
      const user = await this.db.user.update({
        where: { id },
        data: {
          ...updateDto,
          updatedAt: new Date(),
        },
      });

      this.logger.log(`User profile updated: ${id}`);

      return user;
    } catch (error) {
      this.logger.error(`Failed to update user ${id}: ${error.message}`);
      throw error;
    }
  }

  // Delete user account
  async remove(id: string) {
    try {
      this.logger.warn(`Deleting user account: ${id}`);

      const result = await this.db.user.delete({
        where: { id },
      });

      this.logger.log(`User account deleted: ${id}`);

      return result;
    } catch (error) {
      this.logger.error(`Failed to delete user ${id}: ${error.message}`);
      throw error;
    }
  }

  // Get user statistics
  async getStats(userId: string) {
    try {
      const [snippetCount, tagCount, collectionCount] = await Promise.all([
        this.db.snippet.count({ where: { userId } }),
        this.db.tag.count({ where: { userId } }),
        this.db.collection.count({ where: { userId } }),
      ]);

      return {
        tags: tagCount,
        snippets: snippetCount,
        collections: collectionCount,
      };
    } catch (error) {
      this.logger.error(
        `Failed to get stats for user ${userId}: ${error.message}`,
      );
      throw error;
    }
  }
}
