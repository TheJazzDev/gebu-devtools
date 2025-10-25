import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  Ip,
} from '@nestjs/common';
import { UsersService } from './users.service';
import {
  createUserSchema,
  paramSchema,
  updateUserSchema,
} from './schema/user.schema';
import { ZodSchemaDecorator } from '@/common/decorators';
import { Prisma } from '@prisma/client';

// @SkipThrottle()
@Controller('users')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Post()
  @ZodSchemaDecorator({ body: createUserSchema })
  create(@Body() createUserDto: Prisma.UserCreateInput) {
    return this.usersService.create(createUserDto);
  }

  // @SkipThrottle({ default: false })
  @Get()
  findAll() {
    return this.usersService.findAll();
  }

  @Get(':id')
  @ZodSchemaDecorator({ params: paramSchema })
  findOne(@Param('id') id: string) {
    return this.usersService.findOne(id);
  }

  @Patch(':id')
  @ZodSchemaDecorator({ body: updateUserSchema, params: paramSchema })
  update(
    @Param('id') id: string,
    @Body() updateUserDto: Prisma.UserUpdateInput,
  ) {
    return this.usersService.update(id, updateUserDto);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.usersService.remove(id);
  }
}
