import { Controller, Get, Post, Body, Patch, Param, Delete, UseGuards, Query } from '@nestjs/common';
import { ProposalsService } from './proposals.service';
import { CreateProposalDto } from './dto/create-proposal.dto';
import { UpdateProposalDto } from './dto/update-proposal.dto';
import { AuthGuard } from '@nestjs/passport';
import { CurrentUserDecorator } from 'src/auth/decorators/current-user.decorator';
import { ProposalStatus, UserRole } from '@prisma/client';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';

@UseGuards(AuthGuard('jwt'), RolesGuard)
@Controller('proposals')
export class ProposalsController {
  constructor(private readonly proposalsService: ProposalsService) {}

  @Post()
  @Roles(UserRole.USER)
  create(@CurrentUserDecorator() user, @Body() data: CreateProposalDto) {
    return this.proposalsService.create(user.id, data);
  }

  @Get()
  @Roles(UserRole.USER, UserRole.BROKER)
  findAll(@CurrentUserDecorator() user, @Query() filters: any) {
    return this.proposalsService.findAll(user.role, user.id, filters);
  }

  @Get(':id')
  @Roles(UserRole.USER, UserRole.BROKER)
  findOne(@Param('id') id: string, @CurrentUserDecorator() user) {
    return this.proposalsService.findOne(+id, user.role, user.id);
  }

  @Patch(':id')
  @Roles(UserRole.USER)
  update(@Param('id') id: string, @CurrentUserDecorator() user, @Body() data: UpdateProposalDto) {
    return this.proposalsService.update(+id, user.id, data);
  }

  @Patch(':id/approve')
  @Roles(UserRole.BROKER)
  approve(@Param('id') id: string) {
    return this.proposalsService.approveOrReject(+id, 'approve');
  }

  @Patch(':id/reject')
  @Roles(UserRole.BROKER)
  reject(@Param('id') id: string) {
    return this.proposalsService.approveOrReject(+id, 'reject');
  }

  /*@Delete(':id')
  @Roles(UserRole.USER)
  remove(@Param('id') id: string) {; 
  }
}*/
}