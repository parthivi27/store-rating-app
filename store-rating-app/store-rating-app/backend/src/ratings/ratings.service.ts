import { Injectable, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Rating } from './rating.entity';

@Injectable()
export class RatingsService {
  constructor(@InjectRepository(Rating) private ratingRepo: Repository<Rating>) {}

  async submitOrUpdate(userId: number, storeId: number, value: number) {
    if (value < 1 || value > 5) throw new BadRequestException('Rating must be between 1 and 5');
    const existing = await this.ratingRepo.findOne({ where: { userId, storeId } });
    if (existing) {
      existing.value = value;
      return this.ratingRepo.save(existing);
    }
    const rating = this.ratingRepo.create({ userId, storeId, value });
    return this.ratingRepo.save(rating);
  }

  async count() {
    return this.ratingRepo.count();
  }
}
