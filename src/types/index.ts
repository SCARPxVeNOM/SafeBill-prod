// Core data types for SafeBill application

export interface Product {
  id: string;
  name: string;
  brand: string;
  category: string;
  model?: string;
  serialNumber?: string;
  purchaseDate: Date;
  price: number;
  currency: string;
  store: string;
  storeLocation?: string;
  imageUrl?: string;
}

export interface Warranty {
  id: string;
  productId: string;
  type: 'manufacturer' | 'extended' | 'store' | 'insurance';
  duration: number; // in months
  startDate: Date;
  endDate: Date;
  terms: string;
  coverage: string[];
  exclusions: string[];
  serviceCenters: ServiceCenter[];
  isActive: boolean;
  claimProcess?: string;
  contactInfo: ContactInfo;
}

export interface ServiceCenter {
  id: string;
  name: string;
  address: string;
  city: string;
  state: string;
  pincode: string;
  phone: string;
  email?: string;
  workingHours: string;
  services: string[];
}

export interface ContactInfo {
  phone: string;
  email?: string;
  website?: string;
  address?: string;
}

export interface Document {
  id: string;
  productId: string;
  type: 'invoice' | 'warranty_card' | 'manual' | 'receipt' | 'other';
  title: string;
  filePath: string;
  extractedText?: string;
  extractedData?: ExtractedData;
  uploadDate: Date;
  fileSize: number;
  mimeType: string;
}

export interface ExtractedData {
  productName?: string;
  brand?: string;
  model?: string;
  serialNumber?: string;
  purchaseDate?: Date;
  price?: number;
  store?: string;
  warrantyPeriod?: number;
  warrantyTerms?: string;
  serviceCenterInfo?: ServiceCenter;
  confidence: number; // OCR confidence score
}

export interface Reminder {
  id: string;
  productId: string;
  warrantyId: string;
  type: 'expiry' | 'service' | 'claim' | 'renewal';
  title: string;
  message: string;
  dueDate: Date;
  isActive: boolean;
  isRead: boolean;
  createdAt: Date;
}

export interface User {
  id: string;
  name: string;
  email: string;
  phone: string;
  profileImage?: string;
  preferences: UserPreferences;
  createdAt: Date;
  lastActive: Date;
}

export interface UserPreferences {
  notifications: {
    warrantyExpiry: boolean;
    serviceReminders: boolean;
    claimDeadlines: boolean;
    generalUpdates: boolean;
  };
  reminderTiming: {
    warrantyExpiry: number; // days before expiry
    serviceReminder: number; // days before service due
  };
  language: 'en' | 'hi' | 'ta' | 'te' | 'bn' | 'gu' | 'mr' | 'kn' | 'ml' | 'or' | 'pa' | 'as';
  theme: 'light' | 'dark' | 'auto';
}

export interface AIChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
  context?: {
    productId?: string;
    warrantyId?: string;
    documentId?: string;
  };
}

export interface ClaimProcess {
  id: string;
  productId: string;
  warrantyId: string;
  type: 'repair' | 'replacement' | 'refund';
  status: 'draft' | 'submitted' | 'under_review' | 'approved' | 'rejected' | 'completed';
  description: string;
  issue: string;
  expectedResolution: string;
  submittedDate: Date;
  lastUpdated: Date;
  requiredDocuments: string[];
  submittedDocuments: string[];
  notes?: string;
  resolution?: string;
}

export interface ConsumerRights {
  id: string;
  title: string;
  description: string;
  category: 'warranty' | 'guarantee' | 'refund' | 'replacement' | 'repair' | 'general';
  applicableProducts: string[];
  legalBasis: string;
  timeLimit: string;
  process: string[];
  contactInfo: ContactInfo;
  relatedLaws: string[];
}

// Navigation types
export type RootStackParamList = {
  Main: undefined;
  DocumentScanner: undefined;
  ProductDetail: { productId: string };
  WarrantyDetail: { warrantyId: string };
  AIChat: { context?: { productId?: string; warrantyId?: string } };
  Settings: undefined;
  Profile: undefined;
  ClaimProcess: { productId: string; warrantyId: string };
  ConsumerRights: undefined;
};

export type MainTabParamList = {
  Home: undefined;
  DigitalLocker: undefined;
  AIAssistant: undefined;
  Reminders: undefined;
  More: undefined;
};

// API Response types
export interface APIResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

export interface OCRResponse {
  text: string;
  confidence: number;
  extractedData: ExtractedData;
}

export interface AIResponse {
  message: string;
  suggestions?: string[];
  relatedProducts?: string[];
  nextSteps?: string[];
}

// Form types
export interface ProductFormData {
  name: string;
  brand: string;
  category: string;
  model?: string;
  serialNumber?: string;
  purchaseDate: string;
  price: string;
  store: string;
  storeLocation?: string;
}

export interface WarrantyFormData {
  type: 'manufacturer' | 'extended' | 'store' | 'insurance';
  duration: string;
  startDate: string;
  terms: string;
  coverage: string[];
  exclusions: string[];
  contactPhone: string;
  contactEmail?: string;
  contactWebsite?: string;
}

