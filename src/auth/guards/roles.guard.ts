import { Injectable, CanActivate, ExecutionContext, Logger } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { UserRole } from '@prisma/client';

@Injectable()
export class RolesGuard implements CanActivate {
  private readonly logger = new Logger(RolesGuard.name);
  
  constructor(private reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    const requiredRoles = this.reflector.get<UserRole[]>(
      'roles',
      context.getHandler(),
    );
    
    this.logger.log(`Required roles: ${JSON.stringify(requiredRoles)}`);
    
    if (!requiredRoles) {
      this.logger.log('No required roles found, allowing access');
      return true; 
    }

    const request = context.switchToHttp().getRequest();
    const { user } = request;
    
    this.logger.log(`Full request object keys: ${Object.keys(request)}`);
    this.logger.log(`User from request: ${JSON.stringify(user)}`);
    this.logger.log(`Request headers: ${JSON.stringify(request.headers)}`);
    
    if (!user) {
      this.logger.error('No user found in request');
      return false;
    }
    
    this.logger.log(`User role: ${user.role}`);
    this.logger.log(`User role type: ${typeof user.role}`);
    this.logger.log(`Required roles: ${JSON.stringify(requiredRoles)}`);
    
    const hasRole = requiredRoles.some((role) => {
      this.logger.log(`Comparing user role "${user.role}" with required role "${role}"`);
      return user.role === role;
    });
    
    this.logger.log(`Has required role: ${hasRole}`);
    
    return hasRole;
  }
}