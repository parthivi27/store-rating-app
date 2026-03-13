import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Like } from 'typeorm';
import { Store } from './store.entity';
import { Rating } from '../ratings/rating.entity';

@Injectable()
export class StoresService {
  constructor(
    @InjectRepository(Store) private storeRepo: Repository<Store>,
    @InjectRepository(Rating) private ratingRepo: Repository<Rating>,
  ) {}

  async findAll(query: any, userId?: number) {
    const qb = this.storeRepo.createQueryBuilder('store')
      .leftJoinAndSelect('store.ratings', 'rating')
      .leftJoinAndSelect('store.owner', 'owner');

    if (query.name) qb.andWhere('store.name ILIKE :name', { name: `%${query.name}%` });
    if (query.address) qb.andWhere('store.address ILIKE :address', { address: `%${query.address}%` });

    const sortBy = query.sortBy || 'name';
    const sortDir = query.sortDir?.toUpperCase() === 'DESC' ? 'DESC' : 'ASC';
    qb.orderBy(`store.${sortBy}`, sortDir);

    const stores = await qb.getMany();

    return stores.map((store) => {
      const ratings = store.ratings || [];
      const avgRating = ratings.length
        ? parseFloat((ratings.reduce((s, r) => s + r.value, 0) / ratings.length).toFixed(1))
        : null;
      const userRating = userId ? ratings.find((r) => r.userId === userId) : null;
      return {
        id: store.id,
        name: store.name,
        email: store.email,
        address: store.address,
        ownerId: store.ownerId,
        ownerName: store.owner?.name,
        averageRating: avgRating,
        userRating: userRating ? userRating.value : null,
        totalRatings: ratings.length,
      };
    });
  }

  async findOne(id: number) {
    const store = await this.storeRepo.findOne({ where: { id }, relations: ['ratings', 'ratings.user', 'owner'] });
    if (!store) throw new NotFoundException('Store not found');
    return store;
  }

  async create(dto: any) {
    const store = this.storeRepo.create(dto);
    return this.storeRepo.save(store);
  }

  async getDashboardStats() {
    const totalStores = await this.storeRepo.count();
    const totalRatings = await this.ratingRepo.count();
    return { totalStores, totalRatings };
  }

  async getOwnerDashboard(ownerId: number) {
    const store = await this.storeRepo.findOne({
      where: { ownerId },
      relations: ['ratings', 'ratings.user'],
    });
    if (!store) return { store: null, averageRating: null, raters: [] };

    const ratings = store.ratings || [];
    const avg = ratings.length
      ? parseFloat((ratings.reduce((s, r) => s + r.value, 0) / ratings.length).toFixed(1))
      : null;

    return {
      store: { id: store.id, name: store.name, address: store.address },
      averageRating: avg,
      raters: ratings.map((r) => ({
        userId: r.userId,
        userName: r.user?.name,
        userEmail: r.user?.email,
        rating: r.value,
        submittedAt: r.createdAt,
      })),
    };
  }
}
