// Notification service for SafeBill application

import { Platform, Alert } from 'react-native';
import * as Notifications from 'expo-notifications';
import { Reminder, Warranty } from '../types';
import { NOTIFICATION_CONFIG } from '../constants';
import storageService from './storageService';

// Configure notification behavior
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});

class NotificationService {
  private isInitialized = false;
  private expoPushToken: string | null = null;

  constructor() {
    this.initializeNotifications();
  }

  private async initializeNotifications() {
    try {
      // Request permissions
      const { status: existingStatus } = await Notifications.getPermissionsAsync();
      let finalStatus = existingStatus;

      if (existingStatus !== 'granted') {
        const { status } = await Notifications.requestPermissionsAsync();
        finalStatus = status;
      }

      if (finalStatus !== 'granted') {
        console.warn('Notification permissions not granted');
        return;
      }

      // Get push token
      if (Platform.OS !== 'web') {
        this.expoPushToken = (await Notifications.getExpoPushTokenAsync()).data;
        console.log('Expo push token:', this.expoPushToken);
      }

      this.isInitialized = true;
      console.log('Notification service initialized successfully');
    } catch (error) {
      console.error('Failed to initialize notifications:', error);
    }
  }

  // Schedule a notification
  async scheduleNotification(
    title: string,
    body: string,
    trigger: Notifications.NotificationTriggerInput,
    data?: any
  ): Promise<string> {
    try {
      if (!this.isInitialized) {
        throw new Error('Notification service not initialized');
      }

      const notificationId = await Notifications.scheduleNotificationAsync({
        content: {
          title,
          body,
          data,
          sound: 'default',
        },
        trigger,
      });

      return notificationId;
    } catch (error) {
      console.error('Failed to schedule notification:', error);
      throw error;
    }
  }

  // Schedule warranty expiry reminder
  async scheduleWarrantyExpiryReminder(warranty: Warranty): Promise<void> {
    try {
      const daysUntilExpiry = this.getDaysUntilExpiry(warranty.endDate);
      
      if (daysUntilExpiry <= 0) {
        return; // Warranty already expired
      }

      const reminderDays = NOTIFICATION_CONFIG.warrantyExpiryDays;
      
      for (const days of reminderDays) {
        if (daysUntilExpiry >= days) {
          const triggerDate = new Date(warranty.endDate);
          triggerDate.setDate(triggerDate.getDate() - days);

          const title = `Warranty Expiring Soon`;
          const body = `${warranty.productId} warranty expires in ${days} day${days > 1 ? 's' : ''}`;

          await this.scheduleNotification(
            title,
            body,
            { date: triggerDate },
            {
              type: 'warranty_expiry',
              warrantyId: warranty.id,
              productId: warranty.productId,
              daysUntilExpiry: days,
            }
          );
        }
      }
    } catch (error) {
      console.error('Failed to schedule warranty expiry reminder:', error);
    }
  }

  // Schedule service reminder
  async scheduleServiceReminder(
    productId: string,
    serviceDate: Date,
    serviceType: string
  ): Promise<void> {
    try {
      const daysUntilService = this.getDaysUntilExpiry(serviceDate);
      
      if (daysUntilService <= 0) {
        return; // Service date has passed
      }

      const reminderDays = NOTIFICATION_CONFIG.serviceReminderDays;
      
      for (const days of reminderDays) {
        if (daysUntilService >= days) {
          const triggerDate = new Date(serviceDate);
          triggerDate.setDate(triggerDate.getDate() - days);

          const title = `Service Reminder`;
          const body = `${serviceType} service due in ${days} day${days > 1 ? 's' : ''}`;

          await this.scheduleNotification(
            title,
            body,
            { date: triggerDate },
            {
              type: 'service_reminder',
              productId,
              serviceType,
              daysUntilService: days,
            }
          );
        }
      }
    } catch (error) {
      console.error('Failed to schedule service reminder:', error);
    }
  }

  // Schedule claim deadline reminder
  async scheduleClaimDeadlineReminder(
    productId: string,
    claimDeadline: Date,
    claimType: string
  ): Promise<void> {
    try {
      const daysUntilDeadline = this.getDaysUntilExpiry(claimDeadline);
      
      if (daysUntilDeadline <= 0) {
        return; // Deadline has passed
      }

      const reminderDays = NOTIFICATION_CONFIG.claimDeadlineDays;
      
      for (const days of reminderDays) {
        if (daysUntilDeadline >= days) {
          const triggerDate = new Date(claimDeadline);
          triggerDate.setDate(triggerDate.getDate() - days);

          const title = `Claim Deadline Approaching`;
          const body = `${claimType} claim deadline in ${days} day${days > 1 ? 's' : ''}`;

          await this.scheduleNotification(
            title,
            body,
            { date: triggerDate },
            {
              type: 'claim_deadline',
              productId,
              claimType,
              daysUntilDeadline: days,
            }
          );
        }
      }
    } catch (error) {
      console.error('Failed to schedule claim deadline reminder:', error);
    }
  }

  // Cancel a notification
  async cancelNotification(notificationId: string): Promise<void> {
    try {
      await Notifications.cancelScheduledNotificationAsync(notificationId);
    } catch (error) {
      console.error('Failed to cancel notification:', error);
    }
  }

  // Cancel all notifications
  async cancelAllNotifications(): Promise<void> {
    try {
      await Notifications.cancelAllScheduledNotificationsAsync();
    } catch (error) {
      console.error('Failed to cancel all notifications:', error);
    }
  }

  // Get scheduled notifications
  async getScheduledNotifications(): Promise<Notifications.NotificationRequest[]> {
    try {
      return await Notifications.getAllScheduledNotificationsAsync();
    } catch (error) {
      console.error('Failed to get scheduled notifications:', error);
      return [];
    }
  }

  // Show local alert (fallback for when notifications fail)
  showAlert(title: string, message: string, buttons?: any[]): void {
    Alert.alert(title, message, buttons);
  }

  // Show warranty expiry alert
  showWarrantyExpiryAlert(warranty: Warranty): void {
    const daysUntilExpiry = this.getDaysUntilExpiry(warranty.endDate);
    
    if (daysUntilExpiry <= 0) {
      this.showAlert(
        'Warranty Expired',
        `The warranty for ${warranty.productId} has expired. You may still be able to claim under certain conditions.`,
        [
          { text: 'OK', style: 'default' },
          { text: 'View Details', style: 'default' },
        ]
      );
    } else if (daysUntilExpiry <= 7) {
      this.showAlert(
        'Warranty Expiring Soon',
        `The warranty for ${warranty.productId} expires in ${daysUntilExpiry} day${daysUntilExpiry > 1 ? 's' : ''}. Consider making any necessary claims.`,
        [
          { text: 'OK', style: 'default' },
          { text: 'Make Claim', style: 'default' },
        ]
      );
    }
  }

  // Show service reminder alert
  showServiceReminderAlert(productId: string, serviceType: string, daysUntilService: number): void {
    this.showAlert(
      'Service Reminder',
      `${serviceType} service for ${productId} is due in ${daysUntilService} day${daysUntilService > 1 ? 's' : ''}.`,
      [
        { text: 'OK', style: 'default' },
        { text: 'Schedule Service', style: 'default' },
      ]
    );
  }

  // Show claim deadline alert
  showClaimDeadlineAlert(productId: string, claimType: string, daysUntilDeadline: number): void {
    this.showAlert(
      'Claim Deadline Approaching',
      `The deadline for your ${claimType} claim for ${productId} is in ${daysUntilDeadline} day${daysUntilDeadline > 1 ? 's' : ''}.`,
      [
        { text: 'OK', style: 'default' },
        { text: 'Submit Claim', style: 'default' },
      ]
    );
  }

  // Process notification response
  async handleNotificationResponse(response: Notifications.NotificationResponse): Promise<void> {
    try {
      const { notification } = response;
      const data = notification.request.content.data;

      if (data?.type === 'warranty_expiry') {
        // Handle warranty expiry notification
        console.log('Warranty expiry notification tapped:', data);
        // Navigate to warranty details or show alert
      } else if (data?.type === 'service_reminder') {
        // Handle service reminder notification
        console.log('Service reminder notification tapped:', data);
        // Navigate to service scheduling
      } else if (data?.type === 'claim_deadline') {
        // Handle claim deadline notification
        console.log('Claim deadline notification tapped:', data);
        // Navigate to claim submission
      }
    } catch (error) {
      console.error('Failed to handle notification response:', error);
    }
  }

  // Set up notification listeners
  setupNotificationListeners(): void {
    // Handle notification received while app is running
    Notifications.addNotificationReceivedListener((notification) => {
      console.log('Notification received:', notification);
    });

    // Handle notification response (when user taps notification)
    Notifications.addNotificationResponseReceivedListener((response) => {
      this.handleNotificationResponse(response);
    });
  }

  // Utility methods
  private getDaysUntilExpiry(date: Date | string): number {
    const expiryDate = new Date(date);
    const now = new Date();
    const diffTime = expiryDate.getTime() - now.getTime();
    return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  }

  // Check if notifications are enabled
  async areNotificationsEnabled(): Promise<boolean> {
    try {
      const { status } = await Notifications.getPermissionsAsync();
      return status === 'granted';
    } catch (error) {
      console.error('Failed to check notification permissions:', error);
      return false;
    }
  }

  // Request notification permissions
  async requestPermissions(): Promise<boolean> {
    try {
      const { status } = await Notifications.requestPermissionsAsync();
      return status === 'granted';
    } catch (error) {
      console.error('Failed to request notification permissions:', error);
      return false;
    }
  }

  // Get push token
  getPushToken(): string | null {
    return this.expoPushToken;
  }

  // Get service status
  getStatus(): { initialized: boolean; enabled: boolean; pushToken: string | null } {
    return {
      initialized: this.isInitialized,
      enabled: this.isInitialized,
      pushToken: this.expoPushToken,
    };
  }
}

export default new NotificationService();

