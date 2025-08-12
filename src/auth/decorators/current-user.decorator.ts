import { createParamDecorator, ExecutionContext, Logger } from '@nestjs/common';
import { UserRole } from '@prisma/client';

export interface CurrentUser {
  id: number;
  role: UserRole;
  email: string;
}

export const CurrentUserDecorator = createParamDecorator(
  (data: unknown, ctx: ExecutionContext): CurrentUser => {
    const logger = new Logger('CurrentUserDecorator');
    const request = ctx.switchToHttp().getRequest();
    logger.log(`Request user: ${JSON.stringify(request.user)}`);
    return request.user as CurrentUser;
  },
);