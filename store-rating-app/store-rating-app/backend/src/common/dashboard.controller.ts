import { Controller, Get, UseGuards, Request } from '@nestjs/common';
import { JwtAuthGuard, RolesGuard, Roles } from '../common/guards';
import { UsersService } from '../users/users.service';
import { StoresService } from '../stores/stores.service';

@Controller('dashboard')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('admin')
export class DashboardController {
  constructor(
    private usersService: UsersService,
    private storesService: StoresService,
  ) {}

  @Get()
  async getStats() {
    const { totalUsers } = await this.usersService.getDashboardStats();
    const { totalStores, totalRatings } = await this.storesService.getDashboardStats();
    return { totalUsers, totalStores, totalRatings };
  }
}
