import { Module } from '@nestjs/common';
import { PropertiesService } from './properties.service';
import { PropertiesController } from './properties.controller';
import { PrismaService } from 'prisma/prisma.service';
import { AIRecommendationService } from './ia.recomendation.service';

@Module({
  controllers: [PropertiesController],
  providers: [PropertiesService, PrismaService, AIRecommendationService],
})
export class PropertiesModule {}
