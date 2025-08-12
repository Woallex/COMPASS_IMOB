import { Test, TestingModule } from '@nestjs/testing';
import { AIRecommendationService } from './ia.recomendation.service';
import { ConfigService } from '@nestjs/config';

describe('AIRecommendationService', () => {
  let service: AIRecommendationService;
  let mockConfigService: Partial<Record<keyof ConfigService, jest.Mock>>;
  let mockModel: { generateContent: jest.Mock };

  beforeEach(async () => {
    mockConfigService = {
      get: jest.fn().mockReturnValue('fake-api-key'),
    };

    mockModel = {
      generateContent: jest.fn(),
    };

    class TestAIRecommendationService extends AIRecommendationService {
      constructor() {
        super(mockConfigService as any);
        this.model = mockModel as any;
      }
    }

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        { provide: ConfigService, useValue: mockConfigService },
        TestAIRecommendationService,
      ],
    }).compile();

    service = module.get<TestAIRecommendationService>(TestAIRecommendationService);
  });

  it('should throw if GEMINI_API_KEY is missing', () => {
    const badConfigService = {
      get: jest.fn().mockReturnValue(undefined),
    };
    expect(() => new AIRecommendationService(badConfigService as any)).toThrow(
      'GEMINI_API_KEY não está definida nas variáveis de ambiente',
    );
  });

  it('should call generateContent and parse JSON result', async () => {
    const fakeProperties = [{ id: 1, title: 'Casa A' }];
    const fakeUserDescription = 'Quero uma casa grande';

    mockModel.generateContent.mockResolvedValue({
      response: {
        text: () => JSON.stringify({
          recommended: [{ id: 1, title: 'Casa A' }],
          reason: 'Esta casa atende aos seus critérios'
        }),
      },
    });

    const result = await service.recommend(fakeProperties, fakeUserDescription);

    expect(mockModel.generateContent).toHaveBeenCalled();

    expect(result).toEqual({
      recommended: [{ id: 1, title: 'Casa A' }],
      reason: 'Esta casa atende aos seus critérios'
    });
  });

  it('should return error object if JSON.parse fails', async () => {
    mockModel.generateContent.mockResolvedValue({
      response: {
        text: () => 'não é json válido',
      },
    });

    const result = await service.recommend([], 'desc');

    expect(result).toEqual({
      error: 'Serviço de IA indisponível no momento. Tente novamente mais tarde.',
      details: 'Unexpected token \'ã\', "não é json válido" is not valid JSON'
    });
  });
});
