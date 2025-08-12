import { BadRequestException, ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { CreateProposalDto } from './dto/create-proposal.dto';
import { UpdateProposalDto } from './dto/update-proposal.dto';
import { PrismaService } from '../../prisma/prisma.service';
import { PropertyStatus, Proposal, ProposalStatus, UserRole } from '@prisma/client';

@Injectable()
export class ProposalsService {
  constructor(private prisma: PrismaService) {}
  
 async create(userId: number, data: CreateProposalDto): Promise<Proposal> {
    
    const property = await this.prisma.property.findUnique({
      where: { id: data.propertyId },
    });
    if (!property || property.status !== 'ACTIVE') {
      throw new NotFoundException('Property is not active or does not exist');
    }
    return this.prisma.proposal.create({
      data: {
        userId,
        status: ProposalStatus.PENDING,
        propertyId: data.propertyId,
        offeredValue: data.offeredValue,
        message: data.message??'',
      },
    });
  }

  async findAll(userRole: UserRole, userId: number, filters: any): Promise<Proposal[]> {
    const where: any = {};
    if (userRole === UserRole.USER) {
      where.userId = userId;
    }

     return this.prisma.proposal.findMany({
      where,
      include: { property: true }, 
    });
  }

  async findOne(id: number, userRole: UserRole, userId: number): Promise<Proposal>{
    const proposal = await this.prisma.proposal.findUnique({ where: { id } });
    if (!proposal) {
      throw new NotFoundException(`Proposal with ID "${id}" not found.`);
    }
    if (userRole !== UserRole.BROKER && proposal.userId !== userId) {
      throw new ForbiddenException('Access to this proposal is restricted.');
    }
    
    return proposal;
  }

  async update(id: number, userId: number, data: UpdateProposalDto): Promise<Proposal>{
    const proposal = await this.prisma.proposal.findUnique({ where: { id } });
    if (!proposal || proposal.userId !== userId) {
      throw new NotFoundException('Proposal not found or access denied.');
    }
    if (proposal.status !== ProposalStatus.PENDING) {
      throw new BadRequestException('Proposal can only be edited if its status is "pending".');
    }
    return this.prisma.proposal.update({
      where: { id },
      data,
    });

  }


  // Rules: if the proposal is accepted, the property status should be set to INACTIVE
  // If the proposal is rejected, it should remain PENDING or REJECTED
  // If the proposal is accepted, all other proposals for the same property should be rejected
  // If the proposal is rejected, it should not affect the status of the property
  async approveOrReject(id: number, action: 'approve' | 'reject'): Promise<Proposal> {
    return this.prisma.$transaction(async (prisma) => {
      const proposal = await prisma.proposal.findUnique({
        where: { id },
        include: { property: true },
      });

      if (!proposal || proposal.status !== ProposalStatus.PENDING) {
        throw new BadRequestException(`Proposal cannot be ${action}. Status must be "pending".`);
      }

      const updatedProposal = await prisma.proposal.update({
        where: { id },
        data: { status: action === 'approve' ? ProposalStatus.ACCEPTED : ProposalStatus.REJECTED },
      });

      if (action === 'approve') {
        await prisma.property.update({
          where: { id: proposal.propertyId },
          data: { status: PropertyStatus.INACTIVE },
        });
        await prisma.proposal.updateMany({
          where: {
            propertyId: proposal.propertyId,
            id: { not: id },
            status: ProposalStatus.PENDING,
          },
          data: { status: ProposalStatus.REJECTED },
        });
      }
      return updatedProposal;
    });
  }

  //Rules: Only the user who created the proposal can delete it
  async remove(id: number, userId: number): Promise<Proposal> {
    const proposal = await this.prisma.proposal.findUnique({ where: { id } });

    if (!proposal || proposal.userId !== userId) {
      throw new ForbiddenException('You can only delete your own proposals.');
    }

    if (proposal.status !== ProposalStatus.PENDING) {
      throw new BadRequestException('Proposal can only be deleted if its status is "pending".');
    }

    return this.prisma.proposal.update({
      where: { id },
      data: { status: ProposalStatus.INACTIVE },
    });
  }
}
