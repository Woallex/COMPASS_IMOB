import { Controller, Get, Post, Body, Patch, Param, Delete, UseGuards, Query, Logger, HttpStatus } from '@nestjs/common';
import { ProposalsService } from './proposals.service';
import { CreateProposalDto } from './dto/create-proposal.dto';
import { UpdateProposalDto } from './dto/update-proposal.dto';
import { AuthGuard } from '@nestjs/passport';
import { CurrentUserDecorator } from '../auth/decorators/current-user.decorator';
import { UserRole } from '@prisma/client';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { ApiTags, ApiBearerAuth, ApiOperation, ApiResponse, ApiBody, ApiParam, ApiQuery } from '@nestjs/swagger';

@ApiTags('proposals')
@ApiBearerAuth('JWT-auth')
@UseGuards(AuthGuard('jwt'), RolesGuard)
@Controller('proposals')
export class ProposalsController {
  private readonly logger = new Logger(ProposalsController.name);

  constructor(private readonly proposalsService: ProposalsService) {}

  @Post()
  @ApiOperation({ summary: 'Create a new proposal' })
  @ApiResponse({
    status: HttpStatus.CREATED,
    description: 'Proposal created successfully.',
    schema: {
      example: {
        offeredValue: 350000.00,
        message: 'I am interested in buying the property.',
        propertyId: 1
      },
    },
  })
  @ApiResponse({ status: HttpStatus.FORBIDDEN, description: 'Forbidden - Insufficient permissions or unauthorized access.' })
  @ApiBody({
    type: CreateProposalDto,
    examples: {
      a: {
        summary: 'Example of a new proposal',
        value: {
          propertyId: 5,
          offeredValue: 350000.00,
          message: 'I am interested in buying the property.'
        } as CreateProposalDto,
      },
    },
  })
  @Roles(UserRole.USER)
  create(@CurrentUserDecorator() user, @Body() data: CreateProposalDto) {
    this.logger.log(`Creating proposal for user: ${user.id}`);
    return this.proposalsService.create(user.id, data);
  }

  @Get()
  @ApiOperation({ summary: 'Get proposals with filters' })
  @ApiQuery({ name: 'status', enum: ['PENDING', 'ACCEPTED', 'REJECTED'], required: false, example: 'PENDING' })
  @ApiQuery({ name: 'imovel', type: String, required: false, description: 'Part of the property title', example: 'Apartment' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Proposals retrieved successfully.',
    schema: {
      example: [
        {
          id: 1,
          status: 'PENDING',
          offeredValue: 350000.00,
          user: { name: 'João Silva' },
          property: { title: 'Apartment for sale' }
        },
      ],
    },
  })
  @Roles(UserRole.USER, UserRole.BROKER)
  findAll(@CurrentUserDecorator() user, @Query() filters: any) {
    return this.proposalsService.findAll(user.role, user.id, filters);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get a specific proposal by ID' })
  @ApiParam({ name: 'id', type: Number, example: 1 })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Proposal retrieved successfully.',
    schema: {
      example: {
        id: 1,
        offeredValue: 350000.00,
        message: 'I am interested in buying the property.',
        status: 'PENDING',
        user: { id: 10, name: 'João Silva' },
        property: { id: 5, title: 'Apartment for sale' }
      }
    },
  })
  @ApiResponse({ status: HttpStatus.NOT_FOUND, description: 'Proposal not found.' })
  @Roles(UserRole.USER, UserRole.BROKER)
  findOne(@Param('id') id: string, @CurrentUserDecorator() user) {
    return this.proposalsService.findOne(+id, user.role, user.id);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Update a proposal' })
  @ApiParam({ name: 'id', type: Number, example: 1 })
  @ApiBody({
    type: UpdateProposalDto,
    examples: {
      a: {
        summary: 'Example of updating message and value',
        value: {
          message: 'Updated proposal: still interested.',
          offeredValue: 360000.00
        } as UpdateProposalDto,
      },
    },
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Proposal updated successfully.',
    schema: {
      example: {
        id: 1,
        offeredValue: 360000.00,
        message: 'Updated proposal: still interested.',
        status: 'PENDING',
        updatedAt: '2025-08-12T14:35:00.000Z',
      },
    },
  })
  @ApiResponse({ status: HttpStatus.FORBIDDEN, description: 'Forbidden - You can only update your own pending proposals.' })
  @Roles(UserRole.USER)
  update(@Param('id') id: string, @CurrentUserDecorator() user, @Body() data: UpdateProposalDto) {
    return this.proposalsService.update(+id, user.id, data);
  }

  @Patch(':id/approve')
  @ApiOperation({ summary: 'Approve a proposal (BROKER only)' })
  @ApiParam({ name: 'id', type: Number, example: 1 })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Proposal approved successfully.',
    schema: {
      example: {
        id: 1,
        status: 'ACCEPTED',
        message: 'Proposal approved!',
        updatedAt: '2025-08-12T14:40:00.000Z',
      },
    },
  })
  @ApiResponse({ status: HttpStatus.FORBIDDEN, description: 'Forbidden - Only brokers can approve proposals.' })
  @ApiResponse({ status: HttpStatus.BAD_REQUEST, description: 'Invalid proposal status for approval.' })
  @Roles(UserRole.BROKER)
  approve(@Param('id') id: string) {
    return this.proposalsService.approveOrReject(+id, 'approve');
  }

  @Patch(':id/reject')
  @ApiOperation({ summary: 'Reject a proposal (BROKER only)' })
  @ApiParam({ name: 'id', type: Number, example: 2 })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Proposal rejected successfully.',
    schema: {
      example: {
        id: 2,
        status: 'REJECTED',
        message: 'Proposal rejected.',
        updatedAt: '2025-08-12T14:41:00.000Z',
      },
    },
  })
  @ApiResponse({ status: HttpStatus.FORBIDDEN, description: 'Forbidden - Only brokers can reject proposals.' })
  @ApiResponse({ status: HttpStatus.BAD_REQUEST, description: 'Invalid proposal status for rejection.' })
  @Roles(UserRole.BROKER)
  reject(@Param('id') id: string) {
    return this.proposalsService.approveOrReject(+id, 'reject');
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Deactivate a proposal (soft-delete)' })
  @ApiParam({ name: 'id', type: Number, example: 3 })
  @ApiResponse({ status: HttpStatus.OK, description: 'Proposal deactivated successfully.' })
  @ApiResponse({ status: HttpStatus.NOT_FOUND, description: 'Proposal not found.' })
  @ApiResponse({ status: HttpStatus.FORBIDDEN, description: 'Forbidden - You can only delete your own proposals.' })
  @Roles(UserRole.USER)
  remove(@Param('id') id: string, @CurrentUserDecorator() user) {
    return this.proposalsService.remove(+id, user.id);
  }
}