// App constants and configuration

export const APP_CONFIG = {
  name: 'SafeBill',
  version: '1.0.0',
  description: 'AI-Powered Warranty & Guarantee Manager for Indian Consumers',
  supportEmail: 'support@safebill.in',
  website: 'https://safebill.in',
  privacyPolicy: 'https://safebill.in/privacy',
  termsOfService: 'https://safebill.in/terms',
};

export const COLORS = {
  primary: {
    50: '#f0f9ff',
    100: '#e0f2fe',
    200: '#bae6fd',
    300: '#7dd3fc',
    400: '#38bdf8',
    500: '#0ea5e9',
    600: '#0284c7',
    700: '#0369a1',
    800: '#075985',
    900: '#0c4a6e',
  },
  secondary: {
    50: '#fefce8',
    100: '#fef9c3',
    200: '#fef08a',
    300: '#fde047',
    400: '#facc15',
    500: '#eab308',
    600: '#ca8a04',
    700: '#a16207',
    800: '#854d0e',
    900: '#713f12',
  },
  success: '#10b981',
  warning: '#f59e0b',
  error: '#ef4444',
  indian: {
    saffron: '#ff9933',
    white: '#ffffff',
    green: '#138808',
  },
  gray: {
    50: '#f9fafb',
    100: '#f3f4f6',
    200: '#e5e7eb',
    300: '#d1d5db',
    400: '#9ca3af',
    500: '#6b7280',
    600: '#4b5563',
    700: '#374151',
    800: '#1f2937',
    900: '#111827',
  },
  white: '#ffffff',
};

export const SIZES = {
  xs: 12,
  sm: 14,
  base: 16,
  lg: 18,
  xl: 20,
  '2xl': 24,
  '3xl': 30,
  '4xl': 36,
  '5xl': 48,
  '6xl': 60,
};

export const SPACING = {
  xs: 4,
  sm: 8,
  base: 16,
  lg: 24,
  xl: 32,
  '2xl': 48,
  '3xl': 64,
};

export const BORDER_RADIUS = {
  sm: 4,
  base: 8,
  lg: 12,
  xl: 16,
  '2xl': 24,
  full: 9999,
};

export const SHADOWS = {
  sm: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
  },
  base: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  lg: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 4,
  },
  xl: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.2,
    shadowRadius: 16,
    elevation: 8,
  },
};

export const PRODUCT_CATEGORIES = [
  'Electronics',
  'Appliances',
  'Mobile & Accessories',
  'Computers & Laptops',
  'Home & Kitchen',
  'Furniture',
  'Automotive',
  'Fashion & Apparel',
  'Health & Beauty',
  'Sports & Fitness',
  'Books & Media',
  'Toys & Games',
  'Other',
];

export const WARRANTY_TYPES = [
  { value: 'manufacturer', label: 'Manufacturer Warranty' },
  { value: 'extended', label: 'Extended Warranty' },
  { value: 'store', label: 'Store Warranty' },
  { value: 'insurance', label: 'Insurance Coverage' },
];

export const DOCUMENT_TYPES = [
  { value: 'invoice', label: 'Invoice/Bill' },
  { value: 'warranty_card', label: 'Warranty Card' },
  { value: 'manual', label: 'User Manual' },
  { value: 'receipt', label: 'Receipt' },
  { value: 'other', label: 'Other' },
];

export const REMINDER_TYPES = [
  { value: 'expiry', label: 'Warranty Expiry' },
  { value: 'service', label: 'Service Due' },
  { value: 'claim', label: 'Claim Deadline' },
  { value: 'renewal', label: 'Renewal Reminder' },
];

export const SUPPORTED_LANGUAGES = [
  { code: 'en', name: 'English', nativeName: 'English' },
  { code: 'hi', name: 'Hindi', nativeName: 'हिन्दी' },
  { code: 'ta', name: 'Tamil', nativeName: 'தமிழ்' },
  { code: 'te', name: 'Telugu', nativeName: 'తెలుగు' },
  { code: 'bn', name: 'Bengali', nativeName: 'বাংলা' },
  { code: 'gu', name: 'Gujarati', nativeName: 'ગુજરાતી' },
  { code: 'mr', name: 'Marathi', nativeName: 'मराठी' },
  { code: 'kn', name: 'Kannada', nativeName: 'ಕನ್ನಡ' },
  { code: 'ml', name: 'Malayalam', nativeName: 'മലയാളം' },
  { code: 'or', name: 'Odia', nativeName: 'ଓଡ଼ିଆ' },
  { code: 'pa', name: 'Punjabi', nativeName: 'ਪੰਜਾਬੀ' },
  { code: 'as', name: 'Assamese', nativeName: 'অসমীয়া' },
];

export const INDIAN_STATES = [
  'Andhra Pradesh',
  'Arunachal Pradesh',
  'Assam',
  'Bihar',
  'Chhattisgarh',
  'Goa',
  'Gujarat',
  'Haryana',
  'Himachal Pradesh',
  'Jharkhand',
  'Karnataka',
  'Kerala',
  'Madhya Pradesh',
  'Maharashtra',
  'Manipur',
  'Meghalaya',
  'Mizoram',
  'Nagaland',
  'Odisha',
  'Punjab',
  'Rajasthan',
  'Sikkim',
  'Tamil Nadu',
  'Telangana',
  'Tripura',
  'Uttar Pradesh',
  'Uttarakhand',
  'West Bengal',
  'Andaman and Nicobar Islands',
  'Chandigarh',
  'Dadra and Nagar Haveli and Daman and Diu',
  'Delhi',
  'Jammu and Kashmir',
  'Ladakh',
  'Lakshadweep',
  'Puducherry',
];

export const CONSUMER_RIGHTS_CATEGORIES = [
  'Warranty Rights',
  'Guarantee Claims',
  'Refund Policy',
  'Replacement Rights',
  'Repair Services',
  'Product Safety',
  'Data Protection',
  'General Consumer Rights',
];

export const API_ENDPOINTS = {
  baseUrl: 'https://api.safebill.in/v1',
  auth: {
    login: '/auth/login',
    register: '/auth/register',
    refresh: '/auth/refresh',
    logout: '/auth/logout',
  },
  products: {
    list: '/products',
    create: '/products',
    update: '/products/:id',
    delete: '/products/:id',
    search: '/products/search',
  },
  warranties: {
    list: '/warranties',
    create: '/warranties',
    update: '/warranties/:id',
    delete: '/warranties/:id',
  },
  documents: {
    upload: '/documents/upload',
    process: '/documents/process',
    list: '/documents',
    delete: '/documents/:id',
  },
  ai: {
    chat: '/ai/chat',
    extract: '/ai/extract',
    summarize: '/ai/summarize',
  },
  reminders: {
    list: '/reminders',
    create: '/reminders',
    update: '/reminders/:id',
    delete: '/reminders/:id',
  },
  claims: {
    list: '/claims',
    create: '/claims',
    update: '/claims/:id',
    delete: '/claims/:id',
  },
};

export const STORAGE_KEYS = {
  user: 'user_data',
  products: 'products_data',
  warranties: 'warranties_data',
  documents: 'documents_data',
  reminders: 'reminders_data',
  settings: 'app_settings',
  aiChatHistory: 'ai_chat_history',
  onboarding: 'onboarding_completed',
};

export const OCR_CONFIG = {
  languages: ['eng', 'hin', 'tam', 'tel', 'ben', 'guj', 'mar', 'kan', 'mal', 'ori', 'pan', 'asm'],
  confidenceThreshold: 0.7,
  maxFileSize: 10 * 1024 * 1024, // 10MB
  supportedFormats: ['image/jpeg', 'image/png', 'image/webp', 'application/pdf'],
};

export const NOTIFICATION_CONFIG = {
  warrantyExpiryDays: [30, 7, 1], // Remind 30, 7, and 1 days before expiry
  serviceReminderDays: [14, 3, 1], // Remind 14, 3, and 1 days before service due
  claimDeadlineDays: [7, 3, 1], // Remind 7, 3, and 1 days before claim deadline
};

export const AI_PROMPTS = {
  warrantyExtraction: `
    Extract warranty information from the following text. Look for:
    - Product name and brand
    - Warranty period (in months/years)
    - Warranty terms and conditions
    - Service center information
    - Contact details
    - Exclusions and limitations
    - Claim process
    
    Return the information in a structured JSON format.
  `,
  documentSummary: `
    Summarize the following warranty document in simple, easy-to-understand language.
    Focus on:
    - What is covered
    - What is not covered
    - How long the warranty lasts
    - How to make a claim
    - Important dates and deadlines
  `,
  consumerRightsAdvice: `
    Based on the product category and warranty information, provide advice on:
    - Consumer rights under Indian law
    - How to enforce warranty claims
    - Steps to take if warranty is denied
    - Legal remedies available
    - Relevant consumer protection laws
  `,
};
