import { Controller, Get, Post, Body, Patch, Param, Delete, UseGuards, Query, Logger } from '@nestjs/common';
import { ProposalsService } from './proposals.service';
import { CreateProposalDto } from './dto/create-proposal.dto';
import { UpdateProposalDto } from './dto/update-proposal.dto';
import { AuthGuard } from '@nestjs/passport';
import { CurrentUserDecorator } from '../auth/decorators/current-user.decorator';
import { ProposalStatus, UserRole } from '@prisma/client';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { ApiTags, ApiBearerAuth, ApiOperation, ApiResponse } from '@nestjs/swagger';

@ApiTags('proposals')
@ApiBearerAuth('JWT-auth')
@UseGuards(AuthGuard('jwt'), RolesGuard)
@Controller('proposals')
export class ProposalsController {
  private readonly logger = new Logger(ProposalsController.name);
  
  constructor(private readonly proposalsService: ProposalsService) {}

  @Get('test-auth')
  @ApiOperation({ summary: 'Test authentication endpoint' })
  @ApiResponse({ status: 200, description: 'Authentication working' })
  testAuth(@CurrentUserDecorator() user) {
    this.logger.log(`Test auth endpoint - User: ${JSON.stringify(user)}`);
    return { message: 'Auth working', user };
  }

  @Post()
  @ApiOperation({ summary: 'Create a new proposal' })
  @ApiResponse({ status: 201, description: 'Proposal created successfully' })
  @ApiResponse({ status: 403, description: 'Forbidden - Insufficient permissions' })
  @Roles(UserRole.USER)
  create(@CurrentUserDecorator() user, @Body() data: CreateProposalDto) {
    this.logger.log(`Creating proposal for user: ${JSON.stringify(user)}`);
    this.logger.log(`User role: ${user.role}`);
    this.logger.log(`Required roles: ${UserRole.USER}`);
    return this.proposalsService.create(user.id, data);
  }

  @Get()
  @ApiOperation({ summary: 'Get all proposals' })
  @ApiResponse({ status: 200, description: 'Proposals retrieved successfully' })
  @Roles(UserRole.USER, UserRole.BROKER)
  findAll(@CurrentUserDecorator() user, @Query() filters: any) {
    return this.proposalsService.findAll(user.role, user.id, filters);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get a specific proposal' })
  @ApiResponse({ status: 200, description: 'Proposal retrieved successfully' })
  @Roles(UserRole.USER, UserRole.BROKER)
  findOne(@Param('id') id: string, @CurrentUserDecorator() user) {
    return this.proposalsService.findOne(+id, user.role, user.id);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Update a proposal' })
  @ApiResponse({ status: 200, description: 'Proposal updated successfully' })
  @Roles(UserRole.USER)
  update(@Param('id') id: string, @CurrentUserDecorator() user, @Body() data: UpdateProposalDto) {
    return this.proposalsService.update(+id, user.id, data);
  }

  @Patch(':id/approve')
  @ApiOperation({ summary: 'Approve a proposal (BROKER only)' })
  @ApiResponse({ status: 200, description: 'Proposal approved successfully' })
  @Roles(UserRole.BROKER)
  approve(@Param('id') id: string) {
    return this.proposalsService.approveOrReject(+id, 'approve');
  }

  @Patch(':id/reject')
  @ApiOperation({ summary: 'Reject a proposal (BROKER only)' })
  @ApiResponse({ status: 200, description: 'Proposal rejected successfully' })
  @Roles(UserRole.BROKER)
  reject(@Param('id') id: string) {
    return this.proposalsService.approveOrReject(+id, 'reject');
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete a proposal' })
  @ApiResponse({ status: 200, description: 'Proposal deleted successfully' })
  @Roles(UserRole.USER)
  remove(@Param('id') id: string) { 
  }
}