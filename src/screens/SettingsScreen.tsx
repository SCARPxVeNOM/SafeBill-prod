// Settings Screen for SafeBill application

import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Alert,
  Switch,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';

import { RootStackParamList } from '../types';
import { COLORS, SIZES, SPACING, SUPPORTED_LANGUAGES } from '../constants';
import { UserPreferences } from '../types';
import storageService from '../services/storageService';

type SettingsNavigationProp = StackNavigationProp<RootStackParamList, 'Settings'>;

const SettingsScreen: React.FC = () => {
  const navigation = useNavigation<SettingsNavigationProp>();
  const [preferences, setPreferences] = useState<UserPreferences | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadSettings();
  }, []);

  const loadSettings = async () => {
    try {
      setIsLoading(true);
      const settings = await storageService.getSettings();
      setPreferences(settings);
    } catch (error) {
      console.error('Failed to load settings:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const updatePreference = async (key: keyof UserPreferences, value: any) => {
    try {
      const updatedPreferences = { ...preferences, [key]: value };
      await storageService.updateSettings(updatedPreferences);
      setPreferences(updatedPreferences);
    } catch (error) {
      console.error('Failed to update preference:', error);
      Alert.alert('Error', 'Failed to update setting. Please try again.');
    }
  };

  const updateNotificationPreference = async (key: keyof UserPreferences['notifications'], value: boolean) => {
    if (!preferences) return;
    
    const updatedNotifications = {
      ...preferences.notifications,
      [key]: value,
    };
    
    await updatePreference('notifications', updatedNotifications);
  };

  const MenuItem = ({ 
    icon, 
    title, 
    subtitle, 
    onPress, 
    rightElement,
    showArrow = true 
  }: {
    icon: keyof typeof Ionicons.glyphMap;
    title: string;
    subtitle?: string;
    onPress: () => void;
    rightElement?: React.ReactNode;
    showArrow?: boolean;
  }) => (
    <TouchableOpacity
      onPress={onPress}
      className="bg-white rounded-xl p-4 mb-3 shadow-sm border border-gray-100"
    >
      <View className="flex-row items-center">
        <View className="w-10 h-10 bg-primary-100 rounded-full items-center justify-center mr-4">
          <Ionicons name={icon} size={20} color={COLORS.primary[600]} />
        </View>
        <View className="flex-1">
          <Text className="text-base font-semibold text-gray-900">{title}</Text>
          {subtitle && (
            <Text className="text-sm text-gray-600 mt-1">{subtitle}</Text>
          )}
        </View>
        {rightElement || (showArrow && (
          <Ionicons name="chevron-forward" size={20} color={COLORS.gray[400]} />
        ))}
      </View>
    </TouchableOpacity>
  );

  const SwitchItem = ({ 
    icon, 
    title, 
    subtitle, 
    value, 
    onValueChange 
  }: {
    icon: keyof typeof Ionicons.glyphMap;
    title: string;
    subtitle?: string;
    value: boolean;
    onValueChange: (value: boolean) => void;
  }) => (
    <View className="bg-white rounded-xl p-4 mb-3 shadow-sm border border-gray-100">
      <View className="flex-row items-center">
        <View className="w-10 h-10 bg-primary-100 rounded-full items-center justify-center mr-4">
          <Ionicons name={icon} size={20} color={COLORS.primary[600]} />
        </View>
        <View className="flex-1">
          <Text className="text-base font-semibold text-gray-900">{title}</Text>
          {subtitle && (
            <Text className="text-sm text-gray-600 mt-1">{subtitle}</Text>
          )}
        </View>
        <Switch
          value={value}
          onValueChange={onValueChange}
          trackColor={{ false: COLORS.gray[300], true: COLORS.primary[200] }}
          thumbColor={value ? COLORS.primary[600] : COLORS.gray[400]}
        />
      </View>
    </View>
  );

  if (isLoading) {
    return (
      <SafeAreaView className="flex-1 bg-gray-50">
        <View className="flex-1 items-center justify-center">
          <Text className="text-lg text-gray-600">Loading...</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView className="flex-1 bg-gray-50">
      <ScrollView className="flex-1">
        {/* General Settings */}
        <View className="px-6 py-6">
          <Text className="text-lg font-semibold text-gray-900 mb-4">General</Text>
          
          <MenuItem
            icon="person"
            title="Profile"
            subtitle="Manage your personal information"
            onPress={() => navigation.navigate('Profile')}
          />

          <MenuItem
            icon="language"
            title="Language"
            subtitle={SUPPORTED_LANGUAGES.find(l => l.code === preferences?.language)?.nativeName || 'English'}
            onPress={() => {
              Alert.alert('Language', 'Language selection will be implemented soon!');
            }}
          />

          <MenuItem
            icon="color-palette"
            title="Theme"
            subtitle={preferences?.theme || 'Light'}
            onPress={() => {
              Alert.alert('Theme', 'Theme selection will be implemented soon!');
            }}
          />
        </View>

        {/* Notification Settings */}
        <View className="px-6 mb-6">
          <Text className="text-lg font-semibold text-gray-900 mb-4">Notifications</Text>
          
          <SwitchItem
            icon="time"
            title="Warranty Expiry"
            subtitle="Get notified before warranties expire"
            value={preferences?.notifications.warrantyExpiry || false}
            onValueChange={(value) => updateNotificationPreference('warrantyExpiry', value)}
          />

          <SwitchItem
            icon="construct"
            title="Service Reminders"
            subtitle="Reminders for scheduled services"
            value={preferences?.notifications.serviceReminders || false}
            onValueChange={(value) => updateNotificationPreference('serviceReminders', value)}
          />

          <SwitchItem
            icon="document-text"
            title="Claim Deadlines"
            subtitle="Alerts for claim submission deadlines"
            value={preferences?.notifications.claimDeadlines || false}
            onValueChange={(value) => updateNotificationPreference('claimDeadlines', value)}
          />

          <SwitchItem
            icon="megaphone"
            title="General Updates"
            subtitle="App updates and general notifications"
            value={preferences?.notifications.generalUpdates || false}
            onValueChange={(value) => updateNotificationPreference('generalUpdates', value)}
          />
        </View>

        {/* Reminder Settings */}
        <View className="px-6 mb-6">
          <Text className="text-lg font-semibold text-gray-900 mb-4">Reminder Timing</Text>
          
          <MenuItem
            icon="time"
            title="Warranty Expiry Reminders"
            subtitle={`${preferences?.reminderTiming.warrantyExpiry || 30} days before expiry`}
            onPress={() => {
              Alert.alert('Reminder Timing', 'Reminder timing settings will be implemented soon!');
            }}
          />

          <MenuItem
            icon="construct"
            title="Service Reminders"
            subtitle={`${preferences?.reminderTiming.serviceReminder || 14} days before service`}
            onPress={() => {
              Alert.alert('Reminder Timing', 'Reminder timing settings will be implemented soon!');
            }}
          />
        </View>

        {/* Privacy & Security */}
        <View className="px-6 mb-6">
          <Text className="text-lg font-semibold text-gray-900 mb-4">Privacy & Security</Text>
          
          <MenuItem
            icon="shield-checkmark"
            title="Privacy Policy"
            subtitle="How we protect your data"
            onPress={() => {
              Alert.alert('Privacy Policy', 'Privacy policy will be implemented soon!');
            }}
          />

          <MenuItem
            icon="lock-closed"
            title="Data Security"
            subtitle="Manage your data security settings"
            onPress={() => {
              Alert.alert('Data Security', 'Data security settings will be implemented soon!');
            }}
          />

          <MenuItem
            icon="trash"
            title="Delete All Data"
            subtitle="Permanently delete all your data"
            onPress={() => {
              Alert.alert(
                'Delete All Data',
                'This will permanently delete all your products, warranties, and documents. This action cannot be undone.',
                [
                  { text: 'Cancel', style: 'cancel' },
                  {
                    text: 'Delete All Data',
                    style: 'destructive',
                    onPress: async () => {
                      try {
                        await storageService.clearAllData();
                        Alert.alert('Success', 'All data has been deleted.');
                      } catch (error) {
                        console.error('Failed to delete all data:', error);
                        Alert.alert('Error', 'Failed to delete data. Please try again.');
                      }
                    },
                  },
                ]
              );
            }}
          />
        </View>

        {/* About */}
        <View className="px-6 mb-6">
          <Text className="text-lg font-semibold text-gray-900 mb-4">About</Text>
          
          <MenuItem
            icon="information-circle"
            title="App Version"
            subtitle="1.0.0"
            onPress={() => {}}
            showArrow={false}
          />

          <MenuItem
            icon="document-text"
            title="Terms of Service"
            subtitle="Read our terms and conditions"
            onPress={() => {
              Alert.alert('Terms of Service', 'Terms of service will be implemented soon!');
            }}
          />

          <MenuItem
            icon="code-slash"
            title="Open Source Licenses"
            subtitle="Third-party libraries and licenses"
            onPress={() => {
              Alert.alert('Open Source Licenses', 'Open source licenses will be implemented soon!');
            }}
          />
        </View>

        {/* Bottom Spacing */}
        <View className="h-6" />
      </ScrollView>
    </SafeAreaView>
  );
};

export default SettingsScreen;

