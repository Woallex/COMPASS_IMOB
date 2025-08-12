import { Test, TestingModule } from '@nestjs/testing';
import { PropertiesController } from './properties.controller';
import { PropertiesService } from './properties.service';
import { AIRecommendationService } from './ia.recomendation.service';
import { PropertyStatus} from '@prisma/client';
import { CreatePropertyDto } from './dto/create-property.dto';
import { UpdatePropertyDto } from './dto/update-property.dto';
import { FilterPropertiesDto } from './dto/filter-properties.dto';
import { PropertyType } from './dto/filter-properties.dto';


describe('PropertiesController', () => {
  
  let controller: PropertiesController;
  let propertiesService: Partial<Record<keyof PropertiesService, jest.Mock>>;
  let aiRecommendationService: Partial<Record<'recommend', jest.Mock>>;

  beforeEach(async () => {
    propertiesService = {
      create: jest.fn(),
      findAll: jest.fn(),
      findOne: jest.fn(),
      update: jest.fn(),
      remove: jest.fn(),
    };

    aiRecommendationService = {
      recommend: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      controllers: [PropertiesController],
      providers: [
        { provide: PropertiesService, useValue: propertiesService },
        { provide: AIRecommendationService, useValue: aiRecommendationService },
      ],
    }).compile();

    controller = module.get<PropertiesController>(PropertiesController);
  });

  describe('recommend', () => {
    it('should call AIRecommendationService.recommend with properties and description', async () => {
      const properties = [{ id: 1, title: 'Prop1' }];
      const description = 'some description';

      (propertiesService.findAll as jest.Mock).mockResolvedValue(properties);
      (aiRecommendationService.recommend as jest.Mock).mockReturnValue(['recommended_property']);

      const result = await controller.recommend({ descripetion: description });

      expect(propertiesService.findAll).toHaveBeenCalledWith({ status: PropertyStatus.ACTIVE });
      expect(aiRecommendationService.recommend).toHaveBeenCalledWith(properties, description);
      expect(result).toEqual(['recommended_property']);
    });
  });

  describe('create', () => {
    it('should create a property', async () => {
      const dto: CreatePropertyDto = {
        title: 'Casa Bonita',
        description: 'Linda casa',
        price: 100000,
        type: PropertyType.SALE,
        address: {
          street: 'Rua A',
          number: '123',
          city: 'Cidade',
          state: 'Estado',
          CEP: '12345-678',
          country: 'Brasil',
        },
      };

      const created = { id: 1, ...dto, status: PropertyStatus.ACTIVE };

      (propertiesService.create as jest.Mock).mockResolvedValue(created);

      const result = await controller.create(dto);

      expect(propertiesService.create).toHaveBeenCalledWith(dto);
      expect(result).toEqual(created);
    });
  });

  describe('findAll', () => {
    it('should return filtered properties', async () => {
      const filters: FilterPropertiesDto = {
        type: PropertyType.RENT,
        city: 'Cidade',
      };

      const found = [{ id: 1, title: 'Casa' }];

      (propertiesService.findAll as jest.Mock).mockResolvedValue(found);

      const result = await controller.findAll(filters);

      expect(propertiesService.findAll).toHaveBeenCalledWith(filters);
      expect(result).toEqual(found);
    });
  });

  describe('findOne', () => {
    it('should return a property by id', async () => {
      const property = { id: 1, title: 'Casa Bonita' };

      (propertiesService.findOne as jest.Mock).mockResolvedValue(property);

      const result = await controller.findOne(1);

      expect(propertiesService.findOne).toHaveBeenCalledWith(1);
      expect(result).toEqual(property);
    });
  });

  describe('update', () => {
    it('should update a property', async () => {
      const dto: UpdatePropertyDto = {
        title: 'Casa Atualizada',
      };
      const updated = { id: 1, ...dto };

      (propertiesService.update as jest.Mock).mockResolvedValue(updated);

      const result = await controller.update(1, dto);

      expect(propertiesService.update).toHaveBeenCalledWith(1, dto);
      expect(result).toEqual(updated);
    });
  });

  describe('remove', () => {
    it('should remove (deactivate) a property', async () => {
      const removed = { id: 1, status: PropertyStatus.INACTIVE };

      (propertiesService.remove as jest.Mock).mockResolvedValue(removed);

      const result = await controller.remove(1);

      expect(propertiesService.remove).toHaveBeenCalledWith(1);
      expect(result).toEqual({
        message: 'Imóvel exluido com sucesso',
        property: removed,
      });
    });
  });

});
