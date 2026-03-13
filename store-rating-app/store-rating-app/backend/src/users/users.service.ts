import { Injectable, NotFoundException, ConflictException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Like } from 'typeorm';
import * as bcrypt from 'bcrypt';
import { User, UserRole } from './user.entity';

@Injectable()
export class UsersService {
  constructor(@InjectRepository(User) private userRepo: Repository<User>) {}

  async findAll(query: any) {
    const where: any = {};
    if (query.name) where.name = Like(`%${query.name}%`);
    if (query.email) where.email = Like(`%${query.email}%`);
    if (query.address) where.address = Like(`%${query.address}%`);
    if (query.role) where.role = query.role;

    const order: any = {};
    if (query.sortBy) order[query.sortBy] = query.sortDir?.toUpperCase() || 'ASC';
    else order.name = 'ASC';

    return this.userRepo.find({ where, order, select: ['id', 'name', 'email', 'address', 'role', 'createdAt'] });
  }

  async findOne(id: number) {
    const user = await this.userRepo.findOne({
      where: { id },
      relations: ['stores', 'stores.ratings'],
    });
    if (!user) throw new NotFoundException('User not found');
    return user;
  }

  async create(dto: any) {
    const existing = await this.userRepo.findOne({ where: { email: dto.email } });
    if (existing) throw new ConflictException('Email already exists');
    const hash = await bcrypt.hash(dto.password, 10);
    const user = this.userRepo.create({ ...dto, password: hash });
    return this.userRepo.save(user);
  }

  async updatePassword(userId: number, newPassword: string) {
    const hash = await bcrypt.hash(newPassword, 10);
    await this.userRepo.update(userId, { password: hash });
    return { message: 'Password updated' };
  }

  async getDashboardStats() {
    const totalUsers = await this.userRepo.count();
    return { totalUsers };
  }
}
