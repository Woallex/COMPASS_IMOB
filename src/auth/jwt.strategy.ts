import { Injectable, Logger } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { UsersService } from '../users/users.service';

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  private readonly logger = new Logger(JwtStrategy.name);
  
  constructor(private readonly usersService: UsersService) {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey: process.env.JWT_SECRET || 'fallback-secret-key-for-testing',
    });
    this.logger.log('JwtStrategy initialized');
  }

  async validate(payload: any) {
    this.logger.log(`JWT payload: ${JSON.stringify(payload)}`);
    this.logger.log(`JWT payload.sub: ${payload.sub}`);
    
    if (!payload.sub) {
      this.logger.error('No sub field in JWT payload');
      return null;
    }
    
    const user = await this.usersService.findOne(payload.sub);
    this.logger.log(`User found: ${JSON.stringify(user)}`);
    
    if (!user) {
      this.logger.error('User not found in database');
      return null;
    }
    
    return user;
  }
}
