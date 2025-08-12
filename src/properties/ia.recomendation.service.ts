import { Injectable } from '@nestjs/common';
import { GoogleGenerativeAI } from '@google/generative-ai';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class AIRecommendationService {
  sendPrompt(prompt: string) {
    throw new Error('Method not implemented.');
  }
  protected model;

  constructor(protected configService: ConfigService) {
    const apiKey = this.configService.get<string>('GEMINI_API_KEY');
    if (!apiKey){
        throw new Error('GEMINI_API_KEY não está definida nas variáveis de ambiente')
    }

    const genAI = new GoogleGenerativeAI(apiKey);
    this.model = genAI.getGenerativeModel({ model: 'gemini-2.5-flash' });
  }

  async recommend(properties: any[], userDescription: string) {
  const prompt = `
    Você é um especialista em imóveis.
    Com base na descrição do usuário: "${userDescription}",
    analise a lista de imóveis abaixo e recomende os mais adequados.

    Retorne a resposta em JSON com a seguinte estrutura:
    {
      "recommended": [ ...imóveis... ],
      "reason": "Explicação do porquê esses imóveis foram escolhidos, se não houver nenhum imóvel com as características informadas, avise que não foi encontrado com mensagem amigável."
    }

    Lista de imóveis:
    ${JSON.stringify(properties)}
  `;

  try {
    const result = await this.model.generateContent(prompt);
    let text = result.response.text();

    // Limpa delimitadores de código, se existirem
    text = text.replace(/```json\n|\n```/g, '');

    const parsed = JSON.parse(text);
    return {
      recommended: parsed.recommended ?? [],
      reason: parsed.reason ?? 'A IA não forneceu uma explicação.'
    };
  } catch (error) {
    console.error('Erro ao consultar a IA:', error);

    return {
      error: 'Serviço de IA indisponível no momento. Tente novamente mais tarde.',
      details: error.message
    };
  }
}

}
