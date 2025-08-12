import { Test, TestingModule } from '@nestjs/testing';
import { ProposalsController } from './proposals.controller';
import { ProposalsService } from './proposals.service';
import { CreateProposalDto } from './dto/create-proposal.dto';
import { UpdateProposalDto } from './dto/update-proposal.dto';
import { UserRole } from '@prisma/client';

describe('ProposalsController', () => {
  let controller: ProposalsController;
  let service: ProposalsService;

  const mockProposalsService = {
    create: jest.fn(),
    findAll: jest.fn(),
    findOne: jest.fn(),
    update: jest.fn(),
    approveOrReject: jest.fn(),
    remove: jest.fn(),
  };

  const mockUser = { id: 1, role: UserRole.USER };
  const mockBroker = { id: 2, role: UserRole.BROKER };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [ProposalsController],
      providers: [
        {
          provide: ProposalsService,
          useValue: mockProposalsService,
        },
      ],
    }).compile();

    controller = module.get<ProposalsController>(ProposalsController);
    service = module.get<ProposalsService>(ProposalsService);
  });

  afterEach(() => {
    jest.clearAllMocks;
  });

  it('should create a proposals', async () => {
    const dto: CreateProposalDto = { propertyId: 1, offeredValue: 100000 };
    const result = { id: 1, ...dto };

    mockProposalsService.create.mockResolvedValue(result);

    expect(await controller.create(mockUser, dto)).toEqual(result);
    expect(service.create).toHaveBeenCalledWith(mockUser.id, dto);
  });

  it('should return all proposals (USER)', async () => {
    const filters = { status: 'PENDING'}
    const proposals = [{ id: 1}, { id: 2}]

    mockProposalsService.findAll.mockResolvedValue(proposals)

    expect(await controller.findAll(mockUser, filters)).toEqual(proposals);
    expect(service.findAll).toHaveBeenCalledWith(mockUser.role, mockUser.id, filters);
  });

  it('should return a single proposal', async () => {
    const proposal = { id: 1 };
    mockProposalsService.findOne.mockResolvedValue(proposal);

    expect(await controller.findOne('1', mockUser)).toEqual(proposal);
    expect(service.findOne).toHaveBeenCalledWith(1, mockUser.role, mockUser.id);
  });

  it('should update a proposal', async () => {
    const dto: UpdateProposalDto = { offeredValue: 120000 };
    const updated = { id: 1, ...dto };

    mockProposalsService.update.mockResolvedValue(updated);

    expect(await controller.update('1', mockUser, dto)).toEqual(updated);
    expect(service.update).toHaveBeenCalledWith(1, mockUser.id, dto);
  });

  it('should approve a proposal (BROKER)', async () => {
    const approved = { id: 1, status: 'APPROVED' };

    mockProposalsService.approveOrReject.mockResolvedValue(approved);

    expect(await controller.approve('1')).toEqual(approved);
    expect(service.approveOrReject).toHaveBeenCalledWith(1, 'approve');
  });

  it('should reject a proposal (BROKER)', async () => {
    const rejected = { id: 1, status: 'REJECTED' };

    mockProposalsService.approveOrReject.mockResolvedValue(rejected);

    expect(await controller.reject('1')).toEqual(rejected);
    expect(service.approveOrReject).toHaveBeenCalledWith(1, 'reject');
  });

  it('should remove a proposal (USER)', async () => {
    const removed = { id: 1, status: 'INACTIVE' };
    mockProposalsService.remove.mockResolvedValue(removed);

    expect(await controller.remove('1', mockUser)).toEqual(removed);
    expect(service.remove).toHaveBeenCalledWith(1, mockUser.id);
  
  });

});