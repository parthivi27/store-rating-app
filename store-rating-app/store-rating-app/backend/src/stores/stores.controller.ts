import {
  Controller, Get, Post, Body, Param, Query,
  UseGuards, Request, ParseIntPipe,
} from '@nestjs/common';
import { StoresService } from './stores.service';
import { JwtAuthGuard, RolesGuard, Roles } from '../common/guards';
import { UsersService } from '../users/users.service';

@Controller('stores')
@UseGuards(JwtAuthGuard)
export class StoresController {
  constructor(private storesService: StoresService) {}

  @Get()
  findAll(@Query() query: any, @Request() req: any) {
    return this.storesService.findAll(query, req.user?.id);
  }

  @Get('dashboard')
  async adminDashboard(@Request() req: any) {
    if (req.user.role === 'store_owner') {
      return this.storesService.getOwnerDashboard(req.user.id);
    }
    return this.storesService.getDashboardStats();
  }

  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.storesService.findOne(id);
  }

  @Post()
  @UseGuards(RolesGuard)
  @Roles('admin')
  create(@Body() dto: any) {
    return this.storesService.create(dto);
  }
}
