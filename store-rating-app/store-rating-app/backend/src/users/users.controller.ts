import {
  Controller, Get, Post, Patch, Body, Param, Query,
  UseGuards, Request, ParseIntPipe,
} from '@nestjs/common';
import { UsersService } from './users.service';
import { JwtAuthGuard, RolesGuard, Roles } from '../common/guards';
import { IsEmail, IsString, Length, Matches, MaxLength, IsEnum, IsOptional } from 'class-validator';
import { UserRole } from './user.entity';

class CreateUserDto {
  @IsString() @Length(20, 60) name: string;
  @IsEmail() email: string;
  @IsString() @MaxLength(400) address: string;
  @IsString() @Length(8, 16) @Matches(/^(?=.*[A-Z])(?=.*[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?])/) password: string;
  @IsEnum(UserRole) role: UserRole;
}

class UpdatePasswordDto {
  @IsString() @Length(8, 16) @Matches(/^(?=.*[A-Z])(?=.*[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?])/) password: string;
}

@Controller('users')
@UseGuards(JwtAuthGuard, RolesGuard)
export class UsersController {
  constructor(private usersService: UsersService) {}

  @Get()
  @Roles('admin')
  findAll(@Query() query: any) {
    return this.usersService.findAll(query);
  }

  @Get('me')
  getMe(@Request() req: any) {
    return this.usersService.findOne(req.user.id);
  }

  @Get(':id')
  @Roles('admin')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.usersService.findOne(id);
  }

  @Post()
  @Roles('admin')
  create(@Body() dto: CreateUserDto) {
    return this.usersService.create(dto);
  }

  @Patch('password')
  updatePassword(@Request() req: any, @Body() dto: UpdatePasswordDto) {
    return this.usersService.updatePassword(req.user.id, dto.password);
  }
}
