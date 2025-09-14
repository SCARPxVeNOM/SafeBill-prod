// Storage service for SafeBill application using AsyncStorage

import AsyncStorage from '@react-native-async-storage/async-storage';
import { STORAGE_KEYS } from '../constants';
import { Product, Warranty, Document, Reminder, User, UserPreferences, AIChatMessage } from '../types';

class StorageService {
  // User data
  async saveUser(user: User): Promise<void> {
    try {
      await AsyncStorage.setItem(STORAGE_KEYS.user, JSON.stringify(user));
    } catch (error) {
      console.error('Failed to save user:', error);
      throw error;
    }
  }

  async getUser(): Promise<User | null> {
    try {
      const userData = await AsyncStorage.getItem(STORAGE_KEYS.user);
      return userData ? JSON.parse(userData) : null;
    } catch (error) {
      console.error('Failed to get user:', error);
      return null;
    }
  }

  async updateUser(updates: Partial<User>): Promise<void> {
    try {
      const user = await this.getUser();
      if (user) {
        const updatedUser = { ...user, ...updates };
        await this.saveUser(updatedUser);
      }
    } catch (error) {
      console.error('Failed to update user:', error);
      throw error;
    }
  }

  async deleteUser(): Promise<void> {
    try {
      await AsyncStorage.removeItem(STORAGE_KEYS.user);
    } catch (error) {
      console.error('Failed to delete user:', error);
      throw error;
    }
  }

  // Products
  async saveProducts(products: Product[]): Promise<void> {
    try {
      await AsyncStorage.setItem(STORAGE_KEYS.products, JSON.stringify(products));
    } catch (error) {
      console.error('Failed to save products:', error);
      throw error;
    }
  }

  async getProducts(): Promise<Product[]> {
    try {
      const productsData = await AsyncStorage.getItem(STORAGE_KEYS.products);
      return productsData ? JSON.parse(productsData) : [];
    } catch (error) {
      console.error('Failed to get products:', error);
      return [];
    }
  }

  async addProduct(product: Product): Promise<void> {
    try {
      const products = await this.getProducts();
      products.push(product);
      await this.saveProducts(products);
    } catch (error) {
      console.error('Failed to add product:', error);
      throw error;
    }
  }

  async updateProduct(productId: string, updates: Partial<Product>): Promise<void> {
    try {
      const products = await this.getProducts();
      const index = products.findIndex(p => p.id === productId);
      if (index !== -1) {
        products[index] = { ...products[index], ...updates };
        await this.saveProducts(products);
      }
    } catch (error) {
      console.error('Failed to update product:', error);
      throw error;
    }
  }

  async deleteProduct(productId: string): Promise<void> {
    try {
      const products = await this.getProducts();
      const filteredProducts = products.filter(p => p.id !== productId);
      await this.saveProducts(filteredProducts);
    } catch (error) {
      console.error('Failed to delete product:', error);
      throw error;
    }
  }

  // Warranties
  async saveWarranties(warranties: Warranty[]): Promise<void> {
    try {
      await AsyncStorage.setItem(STORAGE_KEYS.warranties, JSON.stringify(warranties));
    } catch (error) {
      console.error('Failed to save warranties:', error);
      throw error;
    }
  }

  async getWarranties(): Promise<Warranty[]> {
    try {
      const warrantiesData = await AsyncStorage.getItem(STORAGE_KEYS.warranties);
      return warrantiesData ? JSON.parse(warrantiesData) : [];
    } catch (error) {
      console.error('Failed to get warranties:', error);
      return [];
    }
  }

  async addWarranty(warranty: Warranty): Promise<void> {
    try {
      const warranties = await this.getWarranties();
      warranties.push(warranty);
      await this.saveWarranties(warranties);
    } catch (error) {
      console.error('Failed to add warranty:', error);
      throw error;
    }
  }

  async updateWarranty(warrantyId: string, updates: Partial<Warranty>): Promise<void> {
    try {
      const warranties = await this.getWarranties();
      const index = warranties.findIndex(w => w.id === warrantyId);
      if (index !== -1) {
        warranties[index] = { ...warranties[index], ...updates };
        await this.saveWarranties(warranties);
      }
    } catch (error) {
      console.error('Failed to update warranty:', error);
      throw error;
    }
  }

  async deleteWarranty(warrantyId: string): Promise<void> {
    try {
      const warranties = await this.getWarranties();
      const filteredWarranties = warranties.filter(w => w.id !== warrantyId);
      await this.saveWarranties(filteredWarranties);
    } catch (error) {
      console.error('Failed to delete warranty:', error);
      throw error;
    }
  }

  // Documents
  async saveDocuments(documents: Document[]): Promise<void> {
    try {
      await AsyncStorage.setItem(STORAGE_KEYS.documents, JSON.stringify(documents));
    } catch (error) {
      console.error('Failed to save documents:', error);
      throw error;
    }
  }

  async getDocuments(): Promise<Document[]> {
    try {
      const documentsData = await AsyncStorage.getItem(STORAGE_KEYS.documents);
      return documentsData ? JSON.parse(documentsData) : [];
    } catch (error) {
      console.error('Failed to get documents:', error);
      return [];
    }
  }

  async addDocument(document: Document): Promise<void> {
    try {
      const documents = await this.getDocuments();
      documents.push(document);
      await this.saveDocuments(documents);
    } catch (error) {
      console.error('Failed to add document:', error);
      throw error;
    }
  }

  async updateDocument(documentId: string, updates: Partial<Document>): Promise<void> {
    try {
      const documents = await this.getDocuments();
      const index = documents.findIndex(d => d.id === documentId);
      if (index !== -1) {
        documents[index] = { ...documents[index], ...updates };
        await this.saveDocuments(documents);
      }
    } catch (error) {
      console.error('Failed to update document:', error);
      throw error;
    }
  }

  async deleteDocument(documentId: string): Promise<void> {
    try {
      const documents = await this.getDocuments();
      const filteredDocuments = documents.filter(d => d.id !== documentId);
      await this.saveDocuments(filteredDocuments);
    } catch (error) {
      console.error('Failed to delete document:', error);
      throw error;
    }
  }

  // Reminders
  async saveReminders(reminders: Reminder[]): Promise<void> {
    try {
      await AsyncStorage.setItem(STORAGE_KEYS.reminders, JSON.stringify(reminders));
    } catch (error) {
      console.error('Failed to save reminders:', error);
      throw error;
    }
  }

  async getReminders(): Promise<Reminder[]> {
    try {
      const remindersData = await AsyncStorage.getItem(STORAGE_KEYS.reminders);
      return remindersData ? JSON.parse(remindersData) : [];
    } catch (error) {
      console.error('Failed to get reminders:', error);
      return [];
    }
  }

  async addReminder(reminder: Reminder): Promise<void> {
    try {
      const reminders = await this.getReminders();
      reminders.push(reminder);
      await this.saveReminders(reminders);
    } catch (error) {
      console.error('Failed to add reminder:', error);
      throw error;
    }
  }

  async updateReminder(reminderId: string, updates: Partial<Reminder>): Promise<void> {
    try {
      const reminders = await this.getReminders();
      const index = reminders.findIndex(r => r.id === reminderId);
      if (index !== -1) {
        reminders[index] = { ...reminders[index], ...updates };
        await this.saveReminders(reminders);
      }
    } catch (error) {
      console.error('Failed to update reminder:', error);
      throw error;
    }
  }

  async deleteReminder(reminderId: string): Promise<void> {
    try {
      const reminders = await this.getReminders();
      const filteredReminders = reminders.filter(r => r.id !== reminderId);
      await this.saveReminders(filteredReminders);
    } catch (error) {
      console.error('Failed to delete reminder:', error);
      throw error;
    }
  }

  // Settings
  async saveSettings(settings: UserPreferences): Promise<void> {
    try {
      await AsyncStorage.setItem(STORAGE_KEYS.settings, JSON.stringify(settings));
    } catch (error) {
      console.error('Failed to save settings:', error);
      throw error;
    }
  }

  async getSettings(): Promise<UserPreferences | null> {
    try {
      const settingsData = await AsyncStorage.getItem(STORAGE_KEYS.settings);
      return settingsData ? JSON.parse(settingsData) : null;
    } catch (error) {
      console.error('Failed to get settings:', error);
      return null;
    }
  }

  async updateSettings(updates: Partial<UserPreferences>): Promise<void> {
    try {
      const settings = await this.getSettings();
      if (settings) {
        const updatedSettings = { ...settings, ...updates };
        await this.saveSettings(updatedSettings);
      }
    } catch (error) {
      console.error('Failed to update settings:', error);
      throw error;
    }
  }

  // AI Chat History
  async saveChatHistory(chatHistory: AIChatMessage[]): Promise<void> {
    try {
      await AsyncStorage.setItem(STORAGE_KEYS.aiChatHistory, JSON.stringify(chatHistory));
    } catch (error) {
      console.error('Failed to save chat history:', error);
      throw error;
    }
  }

  async getChatHistory(): Promise<AIChatMessage[]> {
    try {
      const chatData = await AsyncStorage.getItem(STORAGE_KEYS.aiChatHistory);
      return chatData ? JSON.parse(chatData) : [];
    } catch (error) {
      console.error('Failed to get chat history:', error);
      return [];
    }
  }

  async addChatMessage(message: AIChatMessage): Promise<void> {
    try {
      const chatHistory = await this.getChatHistory();
      chatHistory.push(message);
      await this.saveChatHistory(chatHistory);
    } catch (error) {
      console.error('Failed to add chat message:', error);
      throw error;
    }
  }

  async clearChatHistory(): Promise<void> {
    try {
      await AsyncStorage.removeItem(STORAGE_KEYS.aiChatHistory);
    } catch (error) {
      console.error('Failed to clear chat history:', error);
      throw error;
    }
  }

  // Onboarding
  async setOnboardingCompleted(completed: boolean): Promise<void> {
    try {
      await AsyncStorage.setItem(STORAGE_KEYS.onboarding, JSON.stringify(completed));
    } catch (error) {
      console.error('Failed to set onboarding status:', error);
      throw error;
    }
  }

  async isOnboardingCompleted(): Promise<boolean> {
    try {
      const onboardingData = await AsyncStorage.getItem(STORAGE_KEYS.onboarding);
      return onboardingData ? JSON.parse(onboardingData) : false;
    } catch (error) {
      console.error('Failed to get onboarding status:', error);
      return false;
    }
  }

  // Generic storage methods
  async saveData<T>(key: string, data: T): Promise<void> {
    try {
      await AsyncStorage.setItem(key, JSON.stringify(data));
    } catch (error) {
      console.error(`Failed to save data for key ${key}:`, error);
      throw error;
    }
  }

  async getData<T>(key: string): Promise<T | null> {
    try {
      const data = await AsyncStorage.getItem(key);
      return data ? JSON.parse(data) : null;
    } catch (error) {
      console.error(`Failed to get data for key ${key}:`, error);
      return null;
    }
  }

  async removeData(key: string): Promise<void> {
    try {
      await AsyncStorage.removeItem(key);
    } catch (error) {
      console.error(`Failed to remove data for key ${key}:`, error);
      throw error;
    }
  }

  // Clear all app data
  async clearAllData(): Promise<void> {
    try {
      await AsyncStorage.clear();
    } catch (error) {
      console.error('Failed to clear all data:', error);
      throw error;
    }
  }

  // Get storage usage info
  async getStorageInfo(): Promise<{ used: number; available: number }> {
    try {
      const keys = await AsyncStorage.getAllKeys();
      const data = await AsyncStorage.multiGet(keys);
      
      let used = 0;
      data.forEach(([key, value]) => {
        if (value) {
          used += key.length + value.length;
        }
      });

      return {
        used,
        available: 0, // AsyncStorage doesn't provide available space info
      };
    } catch (error) {
      console.error('Failed to get storage info:', error);
      return { used: 0, available: 0 };
    }
  }
}

export default new StorageService();

