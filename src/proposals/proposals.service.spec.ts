import { Test, TestingModule } from '@nestjs/testing';
import { ProposalsService } from './proposals.service';
import { PrismaService } from '../../prisma/prisma.service';
import { ProposalStatus, PropertyStatus, UserRole } from '@prisma/client';
import { BadRequestException, ForbiddenException, NotFoundException } from '@nestjs/common';

describe('ProposalsService', () => {
  let service: ProposalsService;
  let prisma: PrismaService;

  const mockPrisma = {
    proposal: {
      create: jest.fn(),
      findMany: jest.fn(),
      findUnique: jest.fn(),
      update: jest.fn(),
      updateMany: jest.fn(),
    },
    property: {
      findUnique: jest.fn(),
      update: jest.fn(),
    },
    $transaction: jest.fn().mockImplementation((cb) => cb(mockPrisma)),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ProposalsService,
        {
          provide: PrismaService,
          useValue: mockPrisma,
        },
      ],
    }).compile();

    service = module.get<ProposalsService>(ProposalsService);
    prisma = module.get<PrismaService>(PrismaService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('create', () => {
    it('should create a proposal if property is active', async () => {
      mockPrisma.property.findUnique.mockResolvedValue({ id: 1, status: 'ACTIVE' });
      const expectedProposal = { id: 1, offeredValue: 100000 };
      mockPrisma.proposal.create.mockResolvedValue(expectedProposal);

      const result = await service.create(10, {
        propertyId: 1,
        offeredValue: 100000,
        message: 'Test message',
      });

      expect(result).toEqual(expectedProposal);
      expect(mockPrisma.property.findUnique).toHaveBeenCalled();
      expect(mockPrisma.proposal.create).toHaveBeenCalled();
    });

    it('should throw if property is not found or inactive', async () => {
      mockPrisma.property.findUnique.mockResolvedValue(null);

      await expect(
        service.create(1, { propertyId: 1, offeredValue: 100000, message: '' }),
      ).rejects.toThrow(NotFoundException);
    });
  });

  describe('findAll', () => {
    it('should return all proposals for BROKER', async () => {
      const proposals = [{ id: 1 }, { id: 2 }];
      mockPrisma.proposal.findMany.mockResolvedValue(proposals);

      const result = await service.findAll(UserRole.BROKER, 1, {});
      expect(result).toEqual(proposals);
      expect(mockPrisma.proposal.findMany).toHaveBeenCalledWith({
        where: {},
        include: { property: true },
      });
    });

    it('should return user proposals if role is USER', async () => {
      const proposals = [{ id: 1 }];
      mockPrisma.proposal.findMany.mockResolvedValue(proposals);

      const result = await service.findAll(UserRole.USER, 42, {});
      expect(result).toEqual(proposals);
      expect(mockPrisma.proposal.findMany).toHaveBeenCalledWith({
        where: { userId: 42 },
        include: { property: true },
      });
    });
  });

  describe('findOne', () => {
    it('should return a proposal if user is broker', async () => {
      const proposal = { id: 1, userId: 123 };
      mockPrisma.proposal.findUnique.mockResolvedValue(proposal);

      const result = await service.findOne(1, UserRole.BROKER, 123);
      expect(result).toEqual(proposal);
    });

    it('should return proposal if user is owner', async () => {
      const proposal = { id: 1, userId: 123 };
      mockPrisma.proposal.findUnique.mockResolvedValue(proposal);

      const result = await service.findOne(1, UserRole.USER, 123);
      expect(result).toEqual(proposal);
    });

    it('should throw NotFoundException if proposal not found', async () => {
      mockPrisma.proposal.findUnique.mockResolvedValue(null);

      await expect(service.findOne(1, UserRole.USER, 123)).rejects.toThrow(NotFoundException);
    });

    it('should throw ForbiddenException if user is not owner', async () => {
      const proposal = { id: 1, userId: 999 };
      mockPrisma.proposal.findUnique.mockResolvedValue(proposal);

      await expect(service.findOne(1, UserRole.USER, 123)).rejects.toThrow('Access to this proposal is restricted.');
    });
  });

  describe('update', () => {
    it('should update proposal if it belongs to user and is pending', async () => {
      const proposal = { id: 1, userId: 123, status: ProposalStatus.PENDING };
      const updated = { ...proposal, offeredValue: 200000 };
      mockPrisma.proposal.findUnique.mockResolvedValue(proposal);
      mockPrisma.proposal.update.mockResolvedValue(updated);

      const result = await service.update(1, 123, { offeredValue: 200000 });
      expect(result).toEqual(updated);
    });

    it('should throw NotFoundException if proposal not found or access denied', async () => {
      mockPrisma.proposal.findUnique.mockResolvedValue(null);

      await expect(service.update(1, 123, { offeredValue: 200000 })).rejects.toThrow(NotFoundException);
    });

    it('should throw BadRequestException if status is not pending', async () => {
      const proposal = { id: 1, userId: 123, status: ProposalStatus.ACCEPTED };
      mockPrisma.proposal.findUnique.mockResolvedValue(proposal);

      await expect(service.update(1, 123, { offeredValue: 200000 })).rejects.toThrow('Proposal can only be edited if its status is "pending".');
    });
  });

  describe('approveOrReject', () => {
    it('should approve a proposal and update property + other proposals', async () => {
      const proposal = {
        id: 1,
        userId: 123,
        status: ProposalStatus.PENDING,
        propertyId: 1,
        property: { id: 1 },
      };
      const approvedProposal = { ...proposal, status: ProposalStatus.ACCEPTED };

      mockPrisma.proposal.findUnique.mockResolvedValue(proposal);
      mockPrisma.proposal.update.mockResolvedValue(approvedProposal);
      mockPrisma.property.update.mockResolvedValue({});
      mockPrisma.proposal.updateMany.mockResolvedValue({});

      const result = await service.approveOrReject(1, 'approve');
      expect(result).toEqual(approvedProposal);
      expect(mockPrisma.property.update).toHaveBeenCalled();
      expect(mockPrisma.proposal.updateMany).toHaveBeenCalled();
    });

    it('should reject a proposal without changing property', async () => {
      const proposal = {
        id: 1,
        userId: 123,
        status: ProposalStatus.PENDING,
        propertyId: 1,
        property: { id: 1 },
      };
      const rejectedProposal = { ...proposal, status: ProposalStatus.REJECTED };

      mockPrisma.proposal.findUnique.mockResolvedValue(proposal);
      mockPrisma.proposal.update.mockResolvedValue(rejectedProposal);

      const result = await service.approveOrReject(1, 'reject');
      expect(result).toEqual(rejectedProposal);
      expect(mockPrisma.property.update).not.toHaveBeenCalled();
    });

    it('should throw BadRequestException if status is not pending', async () => {
      const proposal = { id: 1, status: ProposalStatus.REJECTED };
      mockPrisma.proposal.findUnique.mockResolvedValue(proposal);

      await expect(service.approveOrReject(1, 'approve')).rejects.toThrow(BadRequestException);
    });
  });

  describe('remove', () => {
    it('should soft-delete a proposal if it belongs to the user and is pending', async () => {
      const proposal = { id: 1, userId: 123, status: ProposalStatus.PENDING };
      const softDeletedProposal = { ...proposal, status: ProposalStatus.INACTIVE };

      mockPrisma.proposal.findUnique.mockResolvedValue(proposal);
      mockPrisma.proposal.update.mockResolvedValue(softDeletedProposal);

      const result = await service.remove(1, 123);
      expect(result).toEqual(softDeletedProposal);
      expect(mockPrisma.proposal.update).toHaveBeenCalledWith({
        where: { id: 1 },
        data: { status: ProposalStatus.INACTIVE },
      });
    });

    it('should throw ForbiddenException if the user is not the owner', async () => {
      const proposal = { id: 1, userId: 999, status: ProposalStatus.PENDING };
      mockPrisma.proposal.findUnique.mockResolvedValue(proposal);

      await expect(service.remove(1, 123)).rejects.toThrow(ForbiddenException);
    });

    it('should throw BadRequestException if the proposal status is not pending', async () => {
      const proposal = { id: 1, userId: 123, status: ProposalStatus.ACCEPTED };
      mockPrisma.proposal.findUnique.mockResolvedValue(proposal);

      await expect(service.remove(1, 123)).rejects.toThrow(BadRequestException);
    });
  });
  
});