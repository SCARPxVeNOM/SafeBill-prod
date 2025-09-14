// OCR service for SafeBill application using Tesseract.js

import Tesseract from 'tesseract.js';
import { OCR_CONFIG } from '../constants';
import { ExtractedData } from '../types';

class OCRService {
  private isInitialized = false;
  private worker: Tesseract.Worker | null = null;

  constructor() {
    this.initializeWorker();
  }

  private async initializeWorker() {
    try {
      this.worker = await Tesseract.createWorker({
        logger: (m) => {
          if (m.status === 'recognizing text') {
            console.log(`OCR Progress: ${Math.round(m.progress * 100)}%`);
          }
        },
      });

      await this.worker.load();
      await this.worker.loadLanguage('eng+hin'); // English + Hindi
      await this.worker.initialize('eng+hin');
      
      this.isInitialized = true;
      console.log('OCR service initialized successfully');
    } catch (error) {
      console.error('Failed to initialize OCR service:', error);
    }
  }

  // Extract text from image
  async extractText(imageUri: string): Promise<{ text: string; confidence: number }> {
    if (!this.isInitialized || !this.worker) {
      throw new Error('OCR service not initialized');
    }

    try {
      const { data } = await this.worker.recognize(imageUri);
      
      return {
        text: data.text,
        confidence: data.confidence / 100, // Convert to 0-1 scale
      };
    } catch (error) {
      console.error('OCR text extraction failed:', error);
      throw new Error('Failed to extract text from image');
    }
  }

  // Extract structured data from warranty documents
  async extractWarrantyData(imageUri: string): Promise<ExtractedData> {
    try {
      const { text, confidence } = await this.extractText(imageUri);
      
      if (confidence < OCR_CONFIG.confidenceThreshold) {
        console.warn(`Low OCR confidence: ${confidence}`);
      }

      const extractedData = this.parseWarrantyText(text);
      
      return {
        ...extractedData,
        confidence,
      };
    } catch (error) {
      console.error('Warranty data extraction failed:', error);
      throw error;
    }
  }

  // Parse warranty text to extract structured data
  private parseWarrantyText(text: string): Partial<ExtractedData> {
    const extracted: Partial<ExtractedData> = {};

    // Product name patterns
    const productPatterns = [
      /(?:product|item|model|device)[\s:]*([^\n\r]+)/i,
      /(?:name|title)[\s:]*([^\n\r]+)/i,
    ];
    
    for (const pattern of productPatterns) {
      const match = text.match(pattern);
      if (match && !extracted.productName) {
        extracted.productName = match[1].trim();
        break;
      }
    }

    // Brand patterns
    const brandPatterns = [
      /(?:brand|make|manufacturer|company)[\s:]*([^\n\r]+)/i,
      /(?:by|from)[\s:]*([^\n\r]+)/i,
    ];
    
    for (const pattern of brandPatterns) {
      const match = text.match(pattern);
      if (match && !extracted.brand) {
        extracted.brand = match[1].trim();
        break;
      }
    }

    // Model number patterns
    const modelPatterns = [
      /(?:model|model no|model number)[\s:]*([A-Z0-9\-]+)/i,
      /(?:part|part no|part number)[\s:]*([A-Z0-9\-]+)/i,
    ];
    
    for (const pattern of modelPatterns) {
      const match = text.match(pattern);
      if (match && !extracted.model) {
        extracted.model = match[1].trim();
        break;
      }
    }

    // Serial number patterns
    const serialPatterns = [
      /(?:serial|s\/n|sn|serial no|serial number)[\s:]*([A-Z0-9\-]+)/i,
      /(?:imei|imei no|imei number)[\s:]*([0-9]+)/i,
    ];
    
    for (const pattern of serialPatterns) {
      const match = text.match(pattern);
      if (match && !extracted.serialNumber) {
        extracted.serialNumber = match[1].trim();
        break;
      }
    }

    // Purchase date patterns
    const datePatterns = [
      /(?:purchase|buy|purchased|bought)[\s:]*(\d{1,2}[\/\-]\d{1,2}[\/\-]\d{2,4})/i,
      /(?:date|dated)[\s:]*(\d{1,2}[\/\-]\d{1,2}[\/\-]\d{2,4})/i,
      /(?:invoice|bill)[\s:]*(\d{1,2}[\/\-]\d{1,2}[\/\-]\d{2,4})/i,
    ];
    
    for (const pattern of datePatterns) {
      const match = text.match(pattern);
      if (match && !extracted.purchaseDate) {
        const dateStr = match[1];
        const date = this.parseDate(dateStr);
        if (date) {
          extracted.purchaseDate = date;
        }
        break;
      }
    }

    // Price patterns
    const pricePatterns = [
      /(?:price|cost|amount|total)[\s:]*[₹$]?\s*([\d,]+\.?\d*)/i,
      /[₹$]\s*([\d,]+\.?\d*)/g,
    ];
    
    for (const pattern of pricePatterns) {
      const match = text.match(pattern);
      if (match && !extracted.price) {
        const priceStr = match[1].replace(/,/g, '');
        const price = parseFloat(priceStr);
        if (!isNaN(price)) {
          extracted.price = price;
        }
        break;
      }
    }

    // Store patterns
    const storePatterns = [
      /(?:store|shop|retailer|dealer)[\s:]*([^\n\r]+)/i,
      /(?:sold|purchased)[\s:]*([^\n\r]+)/i,
    ];
    
    for (const pattern of storePatterns) {
      const match = text.match(pattern);
      if (match && !extracted.store) {
        extracted.store = match[1].trim();
        break;
      }
    }

    // Warranty period patterns
    const warrantyPatterns = [
      /(?:warranty|guarantee)[\s:]*(\d+)\s*(?:months?|years?|days?)/i,
      /(\d+)\s*(?:months?|years?|days?)[\s:]*warranty/i,
    ];
    
    for (const pattern of warrantyPatterns) {
      const match = text.match(pattern);
      if (match && !extracted.warrantyPeriod) {
        const period = parseInt(match[1]);
        if (!isNaN(period)) {
          extracted.warrantyPeriod = period;
        }
        break;
      }
    }

    // Warranty terms patterns
    const termsPatterns = [
      /(?:terms|conditions|coverage)[\s:]*([^\n\r]+)/i,
      /(?:warranty|guarantee)[\s:]*([^\n\r]+)/i,
    ];
    
    for (const pattern of termsPatterns) {
      const match = text.match(pattern);
      if (match && !extracted.warrantyTerms) {
        extracted.warrantyTerms = match[1].trim();
        break;
      }
    }

    return extracted;
  }

  // Parse date string to Date object
  private parseDate(dateStr: string): Date | null {
    try {
      // Handle different date formats
      const formats = [
        /(\d{1,2})[\/\-](\d{1,2})[\/\-](\d{2,4})/, // DD/MM/YYYY or DD-MM-YYYY
        /(\d{2,4})[\/\-](\d{1,2})[\/\-](\d{1,2})/, // YYYY/MM/DD or YYYY-MM-DD
      ];

      for (const format of formats) {
        const match = dateStr.match(format);
        if (match) {
          let day, month, year;
          
          if (format === formats[0]) {
            // DD/MM/YYYY format
            [, day, month, year] = match;
          } else {
            // YYYY/MM/DD format
            [, year, month, day] = match;
          }

          // Convert 2-digit year to 4-digit
          if (year.length === 2) {
            year = parseInt(year) < 50 ? `20${year}` : `19${year}`;
          }

          const date = new Date(parseInt(year), parseInt(month) - 1, parseInt(day));
          
          // Validate date
          if (!isNaN(date.getTime())) {
            return date;
          }
        }
      }

      return null;
    } catch (error) {
      console.error('Date parsing failed:', error);
      return null;
    }
  }

  // Extract service center information
  async extractServiceCenterInfo(imageUri: string): Promise<any> {
    try {
      const { text } = await this.extractText(imageUri);
      
      const serviceCenterPatterns = [
        /(?:service|repair|center|centre)[\s:]*([^\n\r]+)/i,
        /(?:address|location)[\s:]*([^\n\r]+)/i,
        /(?:phone|contact|mobile)[\s:]*([\d\s\-\+\(\)]+)/i,
        /(?:email|e-mail)[\s:]*([^\s]+@[^\s]+\.[^\s]+)/i,
      ];

      const serviceCenter: any = {};

      serviceCenterPatterns.forEach(pattern => {
        const match = text.match(pattern);
        if (match) {
          const key = pattern.source.includes('service') ? 'name' :
                     pattern.source.includes('address') ? 'address' :
                     pattern.source.includes('phone') ? 'phone' :
                     pattern.source.includes('email') ? 'email' : 'name';
          
          serviceCenter[key] = match[1].trim();
        }
      });

      return Object.keys(serviceCenter).length > 0 ? serviceCenter : null;
    } catch (error) {
      console.error('Service center extraction failed:', error);
      return null;
    }
  }

  // Validate image file
  validateImageFile(file: { type: string; size: number }): { valid: boolean; error?: string } {
    if (!OCR_CONFIG.supportedFormats.includes(file.type)) {
      return {
        valid: false,
        error: `Unsupported file format. Supported formats: ${OCR_CONFIG.supportedFormats.join(', ')}`,
      };
    }

    if (file.size > OCR_CONFIG.maxFileSize) {
      return {
        valid: false,
        error: `File too large. Maximum size: ${OCR_CONFIG.maxFileSize / (1024 * 1024)}MB`,
      };
    }

    return { valid: true };
  }

  // Get OCR status
  getStatus(): { initialized: boolean; available: boolean } {
    return {
      initialized: this.isInitialized,
      available: this.isInitialized && this.worker !== null,
    };
  }

  // Cleanup worker
  async cleanup() {
    if (this.worker) {
      await this.worker.terminate();
      this.worker = null;
      this.isInitialized = false;
    }
  }
}

export default new OCRService();

