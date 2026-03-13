import { Controller, Post, Body, UseGuards, Request } from '@nestjs/common';
import { RatingsService } from './ratings.service';
import { JwtAuthGuard } from '../common/guards';
import { IsInt, Min, Max } from 'class-validator';

class SubmitRatingDto {
  @IsInt() storeId: number;
  @IsInt() @Min(1) @Max(5) value: number;
}

@Controller('ratings')
@UseGuards(JwtAuthGuard)
export class RatingsController {
  constructor(private ratingsService: RatingsService) {}

  @Post()
  submit(@Body() dto: SubmitRatingDto, @Request() req: any) {
    return this.ratingsService.submitOrUpdate(req.user.id, dto.storeId, dto.value);
  }
}
