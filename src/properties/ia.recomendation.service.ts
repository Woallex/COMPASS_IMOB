import { Injectable } from '@nestjs/common';
import { GoogleGenerativeAI } from '@google/generative-ai';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class AIRecommendationService {
  protected model;

  constructor(protected configService: ConfigService) {
    const apiKey = this.configService.get<string>('GEMINI_API_KEY');
    if (!apiKey){
        throw new Error('GEMINI_API_KEY não está definida nas variáveis de ambiente')
    }

    const genAI = new GoogleGenerativeAI(apiKey);
    this.model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });
  }

  async recommend(properties: any[], userDescription: string) {
    const prompt = `
      Você é um especialista em imóveis.
      Com base na descrição do usuário: "${userDescription}",
      analise a lista de imóveis abaixo e recomende apenas os mais adequados.
      Retorne a resposta em JSON, contendo apenas os imóveis selecionados.

      Lista de imóveis:
      ${JSON.stringify(properties)}
    `;

    const result = await this.model.generateContent(prompt);
    const text = result.response.text();

    try {
      return JSON.parse(text);
    } catch {
      return { error: 'Não foi possível interpretar a resposta da IA', raw: text };
    }
  }
}
