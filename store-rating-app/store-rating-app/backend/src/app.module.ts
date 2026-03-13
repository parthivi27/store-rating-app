import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuthModule } from './auth/auth.module';
import { UsersModule } from './users/users.module';
import { StoresModule } from './stores/stores.module';
import { RatingsModule } from './ratings/ratings.module';
import { DashboardController } from './common/dashboard.controller';
import { UsersService } from './users/users.service';
import { StoresService } from './stores/stores.service';
import { User } from './users/user.entity';
import { Store } from './stores/store.entity';
import { Rating } from './ratings/rating.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([User, Store, Rating]),
    TypeOrmModule.forRoot({
      type: 'postgres',
      host: process.env.DB_HOST || 'localhost',
      port: parseInt(process.env.DB_PORT) || 5432,
      username: process.env.DB_USER || 'postgres',
      password: process.env.DB_PASS || 'postgres',
      database: process.env.DB_NAME || 'store_rating',
      autoLoadEntities: true,
      synchronize: true, // disable in production
    }),
    AuthModule,
    UsersModule,
    StoresModule,
    RatingsModule,
  ],
  controllers: [DashboardController],
  providers: [UsersService, StoresService],
})
export class AppModule {}
