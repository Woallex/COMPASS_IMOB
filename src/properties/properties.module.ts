import { Module } from '@nestjs/common';
import { PropertiesService } from './properties.service';
import { ConfigModule } from '@nestjs/config';
import { PropertiesController } from './properties.controller';
import { PrismaService } from '../../prisma/prisma.service';
import { AIRecommendationService } from './ia.recomendation.service';

@Module({
  imports: [ConfigModule],
  controllers: [PropertiesController],
  providers: [PropertiesService, PrismaService, AIRecommendationService],
})
export class PropertiesModule {}
