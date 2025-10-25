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

  async create(createUserDto: Prisma.UserCreateInput) {
    try {
      const user = await this.db.user.create({
        data: createUserDto,
      });

      this.logger.log(`User created: ${user.id}`);

      return user;
    } catch (error) {
      this.logger.error(`Database error creating user: ${error.message}`);
      throw error;
    }
  }

  async findAll() {
    return this.db.user.findMany({
      select: {
        id: true,
        email: true,
        userName: true,
        createdAt: true,
        updatedAt: true,
      },
    });
  }

  async findOne(id: string) {
    const user = await this.db.user.findUnique({
      where: { id },
    });

    if (!user) {
      this.logger.error(`User not found: ${id}`);
      throw new NotFoundException(`User with ID ${id} not found`);
    }

    return user;
  }

  async update(id: string, updateUserDto: Prisma.UserUpdateInput) {
    return this.db.user.update({
      where: { id },
      data: updateUserDto,
    });
  }

  async remove(id: string) {
    return this.db.user.delete({ where: { id } });
  }
}
