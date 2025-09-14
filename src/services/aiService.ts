// AI service for SafeBill application using OpenAI API

import OpenAI from 'openai';
import { AI_PROMPTS, OCR_CONFIG } from '../constants';
import { ExtractedData, AIChatMessage, AIResponse } from '../types';

class AIService {
  private openai: OpenAI | null = null;
  private isInitialized = false;

  constructor() {
    this.initializeOpenAI();
  }

  private async initializeOpenAI() {
    try {
      // In a real app, you'd get this from environment variables or secure storage
      const apiKey = process.env.EXPO_PUBLIC_OPENAI_API_KEY;
      
      if (!apiKey) {
        console.warn('OpenAI API key not found. AI features will be limited.');
        return;
      }

      this.openai = new OpenAI({
        apiKey: apiKey,
        dangerouslyAllowBrowser: true, // For React Native/Expo
      });
      
      this.isInitialized = true;
      console.log('OpenAI initialized successfully');
    } catch (error) {
      console.error('Failed to initialize OpenAI:', error);
    }
  }

  // OCR and document processing
  async extractWarrantyData(text: string): Promise<ExtractedData> {
    if (!this.isInitialized || !this.openai) {
      return this.fallbackExtraction(text);
    }

    try {
      const response = await this.openai.chat.completions.create({
        model: 'gpt-3.5-turbo',
        messages: [
          {
            role: 'system',
            content: AI_PROMPTS.warrantyExtraction,
          },
          {
            role: 'user',
            content: text,
          },
        ],
        temperature: 0.1,
        max_tokens: 1000,
      });

      const extractedText = response.choices[0]?.message?.content || '';
      
      try {
        const extractedData = JSON.parse(extractedText);
        return {
          ...extractedData,
          confidence: 0.8, // AI extraction confidence
        };
      } catch (parseError) {
        console.error('Failed to parse AI response:', parseError);
        return this.fallbackExtraction(text);
      }
    } catch (error) {
      console.error('AI extraction failed:', error);
      return this.fallbackExtraction(text);
    }
  }

  private fallbackExtraction(text: string): ExtractedData {
    // Fallback extraction using simple regex patterns
    const patterns = {
      productName: /(?:product|item|model)[\s:]*([^\n\r]+)/i,
      brand: /(?:brand|make|manufacturer)[\s:]*([^\n\r]+)/i,
      serialNumber: /(?:serial|s\/n|sn)[\s:]*([A-Z0-9\-]+)/i,
      purchaseDate: /(?:purchase|buy|date)[\s:]*(\d{1,2}[\/\-]\d{1,2}[\/\-]\d{2,4})/i,
      price: /(?:price|cost|amount)[\s:]*[₹$]?([\d,]+\.?\d*)/i,
      store: /(?:store|shop|retailer)[\s:]*([^\n\r]+)/i,
      warrantyPeriod: /(?:warranty|guarantee)[\s:]*(\d+)\s*(?:months?|years?|days?)/i,
    };

    const extracted: Partial<ExtractedData> = {
      confidence: 0.3, // Lower confidence for fallback
    };

    Object.entries(patterns).forEach(([key, pattern]) => {
      const match = text.match(pattern);
      if (match) {
        (extracted as any)[key] = match[1].trim();
      }
    });

    return extracted as ExtractedData;
  }

  // Document summarization
  async summarizeDocument(text: string): Promise<string> {
    if (!this.isInitialized || !this.openai) {
      return this.fallbackSummary(text);
    }

    try {
      const response = await this.openai.chat.completions.create({
        model: 'gpt-3.5-turbo',
        messages: [
          {
            role: 'system',
            content: AI_PROMPTS.documentSummary,
          },
          {
            role: 'user',
            content: text,
          },
        ],
        temperature: 0.3,
        max_tokens: 500,
      });

      return response.choices[0]?.message?.content || this.fallbackSummary(text);
    } catch (error) {
      console.error('AI summarization failed:', error);
      return this.fallbackSummary(text);
    }
  }

  private fallbackSummary(text: string): string {
    // Simple fallback summary
    const sentences = text.split(/[.!?]+/).filter(s => s.trim().length > 10);
    const summary = sentences.slice(0, 3).join('. ') + '.';
    return summary || 'Unable to generate summary.';
  }

  // AI Chat functionality
  async chatWithAI(message: string, context?: any): Promise<AIResponse> {
    if (!this.isInitialized || !this.openai) {
      return this.fallbackChatResponse(message);
    }

    try {
      const systemPrompt = this.buildSystemPrompt(context);
      
      const response = await this.openai.chat.completions.create({
        model: 'gpt-3.5-turbo',
        messages: [
          {
            role: 'system',
            content: systemPrompt,
          },
          {
            role: 'user',
            content: message,
          },
        ],
        temperature: 0.7,
        max_tokens: 500,
      });

      const aiMessage = response.choices[0]?.message?.content || '';
      
      return {
        message: aiMessage,
        suggestions: this.extractSuggestions(aiMessage),
        relatedProducts: context?.relatedProducts || [],
        nextSteps: this.extractNextSteps(aiMessage),
      };
    } catch (error) {
      console.error('AI chat failed:', error);
      return this.fallbackChatResponse(message);
    }
  }

  private buildSystemPrompt(context?: any): string {
    let prompt = `You are SafeBill, an AI assistant for warranty and guarantee management for Indian consumers. 
    You help users understand their warranty rights, manage their products, and provide consumer protection guidance.
    
    Key capabilities:
    - Explain warranty terms in simple language
    - Help with warranty claims and processes
    - Provide consumer rights information under Indian law
    - Suggest next steps for warranty issues
    - Answer questions about product warranties and guarantees
    
    Always be helpful, accurate, and focus on Indian consumer protection laws and practices.`;

    if (context?.product) {
      prompt += `\n\nCurrent product context: ${JSON.stringify(context.product)}`;
    }

    if (context?.warranty) {
      prompt += `\n\nCurrent warranty context: ${JSON.stringify(context.warranty)}`;
    }

    return prompt;
  }

  private fallbackChatResponse(message: string): AIResponse {
    const responses = [
      "I understand you have a question about warranties. While I'm currently unable to process your request with AI, I can help you with basic warranty information. Please check your warranty documents or contact the manufacturer directly.",
      "I'm here to help with warranty-related questions. For detailed assistance, please ensure you have your warranty documents handy and contact the relevant service center.",
      "I can help you understand warranty terms and consumer rights. For specific warranty claims, please refer to your warranty documentation or contact the manufacturer's customer service.",
    ];

    return {
      message: responses[Math.floor(Math.random() * responses.length)],
      suggestions: [
        'Check your warranty documents',
        'Contact the manufacturer',
        'Visit the service center',
        'Review consumer rights information',
      ],
      relatedProducts: [],
      nextSteps: [
        'Gather all warranty documents',
        'Note the warranty expiry date',
        'Contact customer service',
      ],
    };
  }

  private extractSuggestions(text: string): string[] {
    const suggestions: string[] = [];
    
    // Extract suggestions from AI response
    const suggestionPatterns = [
      /you can (.*?)(?:\.|$)/gi,
      /try (.*?)(?:\.|$)/gi,
      /consider (.*?)(?:\.|$)/gi,
      /it's recommended to (.*?)(?:\.|$)/gi,
    ];

    suggestionPatterns.forEach(pattern => {
      const matches = text.match(pattern);
      if (matches) {
        matches.forEach(match => {
          const suggestion = match.replace(/^(you can|try|consider|it's recommended to)\s+/i, '').trim();
          if (suggestion.length > 10 && suggestion.length < 100) {
            suggestions.push(suggestion);
          }
        });
      }
    });

    return suggestions.slice(0, 3); // Limit to 3 suggestions
  }

  private extractNextSteps(text: string): string[] {
    const nextSteps: string[] = [];
    
    // Extract next steps from AI response
    const stepPatterns = [
      /first, (.*?)(?:\.|$)/gi,
      /then, (.*?)(?:\.|$)/gi,
      /next, (.*?)(?:\.|$)/gi,
      /finally, (.*?)(?:\.|$)/gi,
      /step \d+: (.*?)(?:\.|$)/gi,
    ];

    stepPatterns.forEach(pattern => {
      const matches = text.match(pattern);
      if (matches) {
        matches.forEach(match => {
          const step = match.replace(/^(first,|then,|next,|finally,|step \d+:)\s+/i, '').trim();
          if (step.length > 10 && step.length < 100) {
            nextSteps.push(step);
          }
        });
      }
    });

    return nextSteps.slice(0, 4); // Limit to 4 steps
  }

  // Consumer rights guidance
  async getConsumerRightsAdvice(productCategory: string, warrantyInfo: any): Promise<string> {
    if (!this.isInitialized || !this.openai) {
      return this.fallbackConsumerRightsAdvice(productCategory);
    }

    try {
      const response = await this.openai.chat.completions.create({
        model: 'gpt-3.5-turbo',
        messages: [
          {
            role: 'system',
            content: AI_PROMPTS.consumerRightsAdvice,
          },
          {
            role: 'user',
            content: `Product category: ${productCategory}\nWarranty info: ${JSON.stringify(warrantyInfo)}`,
          },
        ],
        temperature: 0.3,
        max_tokens: 800,
      });

      return response.choices[0]?.message?.content || this.fallbackConsumerRightsAdvice(productCategory);
    } catch (error) {
      console.error('Consumer rights advice failed:', error);
      return this.fallbackConsumerRightsAdvice(productCategory);
    }
  }

  private fallbackConsumerRightsAdvice(productCategory: string): string {
    return `Under Indian consumer protection laws, you have the right to:
    
1. **Right to Safety**: Products must be safe for use
2. **Right to Information**: Complete information about the product and warranty
3. **Right to Choose**: Freedom to choose from various products
4. **Right to be Heard**: Right to voice complaints and concerns
5. **Right to Redressal**: Right to seek compensation for unfair trade practices
6. **Right to Consumer Education**: Right to acquire knowledge about consumer rights

For ${productCategory} products, ensure you:
- Keep all purchase documents safe
- Register your warranty if required
- Follow the manufacturer's maintenance guidelines
- Contact the service center for any issues
- File complaints with consumer forums if needed

For specific legal advice, consult a consumer rights lawyer or contact the National Consumer Helpline at 1800-11-4000.`;
  }

  // Check if AI service is available
  isAvailable(): boolean {
    return this.isInitialized && this.openai !== null;
  }

  // Get service status
  getStatus(): { initialized: boolean; available: boolean } {
    return {
      initialized: this.isInitialized,
      available: this.isAvailable(),
    };
  }
}

export default new AIService();

