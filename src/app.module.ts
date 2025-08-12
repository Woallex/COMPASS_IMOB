import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { ConfigModule } from '@nestjs/config';
import { ProposalsModule } from './proposals/proposals.module';
import { UsersModule } from './users/users.module';
import { AuthModule } from './auth/auth.module';
import { PropertiesModule } from './properties/properties.module';
import { PrismaService } from '../prisma/prisma.service';

@Module({
imports: [
    ConfigModule.forRoot({
      isGlobal: true,  
    }),
    UsersModule,
    ProposalsModule,
    AuthModule,
    PropertiesModule,
  ],
  controllers: [AppController],
  providers: [AppService, PrismaService],
})
export class AppModule {}
