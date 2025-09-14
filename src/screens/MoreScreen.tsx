// More Screen for SafeBill application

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
import { COLORS, SIZES, SPACING } from '../constants';
import { User, UserPreferences } from '../types';
import storageService from '../services/storageService';

type MoreNavigationProp = StackNavigationProp<RootStackParamList, 'Main'>;

const MoreScreen: React.FC = () => {
  const navigation = useNavigation<MoreNavigationProp>();
  const [user, setUser] = useState<User | null>(null);
  const [preferences, setPreferences] = useState<UserPreferences | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadUserData();
  }, []);

  const loadUserData = async () => {
    try {
      setIsLoading(true);
      const [userData, preferencesData] = await Promise.all([
        storageService.getUser(),
        storageService.getSettings(),
      ]);
      
      setUser(userData);
      setPreferences(preferencesData);
    } catch (error) {
      console.error('Failed to load user data:', error);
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

  const logout = () => {
    Alert.alert(
      'Logout',
      'Are you sure you want to logout?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Logout',
          style: 'destructive',
          onPress: async () => {
            try {
              await storageService.deleteUser();
              // Navigate to login screen or reset app state
              Alert.alert('Success', 'Logged out successfully');
            } catch (error) {
              console.error('Failed to logout:', error);
              Alert.alert('Error', 'Failed to logout. Please try again.');
            }
          },
        },
      ]
    );
  };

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
        {/* Profile Section */}
        <View className="bg-white px-6 py-6 mb-6">
          <View className="flex-row items-center">
            <View className="w-16 h-16 bg-primary-100 rounded-full items-center justify-center mr-4">
              <Ionicons name="person" size={32} color={COLORS.primary[600]} />
            </View>
            <View className="flex-1">
              <Text className="text-xl font-bold text-gray-900">
                {user?.name || 'Guest User'}
              </Text>
              <Text className="text-sm text-gray-600">
                {user?.email || 'guest@example.com'}
              </Text>
            </View>
            <TouchableOpacity
              onPress={() => navigation.navigate('Profile')}
              className="bg-primary-600 rounded-xl px-4 py-2"
            >
              <Text className="text-white font-medium">Edit</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Settings Section */}
        <View className="px-6 mb-6">
          <Text className="text-lg font-semibold text-gray-900 mb-4">Settings</Text>
          
          <MenuItem
            icon="notifications"
            title="Notifications"
            subtitle="Manage your notification preferences"
            onPress={() => {}}
          />

          <MenuItem
            icon="language"
            title="Language"
            subtitle={preferences?.language || 'English'}
            onPress={() => {}}
          />

          <MenuItem
            icon="color-palette"
            title="Theme"
            subtitle={preferences?.theme || 'Light'}
            onPress={() => {}}
          />

          <MenuItem
            icon="shield-checkmark"
            title="Privacy & Security"
            subtitle="Manage your privacy settings"
            onPress={() => {}}
          />
        </View>

        {/* Notification Settings */}
        <View className="px-6 mb-6">
          <Text className="text-lg font-semibold text-gray-900 mb-4">Notification Settings</Text>
          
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

        {/* Support Section */}
        <View className="px-6 mb-6">
          <Text className="text-lg font-semibold text-gray-900 mb-4">Support</Text>
          
          <MenuItem
            icon="help-circle"
            title="Help & FAQ"
            subtitle="Get help and find answers"
            onPress={() => {}}
          />

          <MenuItem
            icon="chatbubble-ellipses"
            title="Contact Support"
            subtitle="Get in touch with our support team"
            onPress={() => {}}
          />

          <MenuItem
            icon="shield-checkmark"
            title="Consumer Rights"
            subtitle="Learn about your consumer rights"
            onPress={() => navigation.navigate('ConsumerRights')}
          />

          <MenuItem
            icon="star"
            title="Rate App"
            subtitle="Rate SafeBill on the App Store"
            onPress={() => {}}
          />
        </View>

        {/* About Section */}
        <View className="px-6 mb-6">
          <Text className="text-lg font-semibold text-gray-900 mb-4">About</Text>
          
          <MenuItem
            icon="information-circle"
            title="About SafeBill"
            subtitle="Version 1.0.0"
            onPress={() => {}}
          />

          <MenuItem
            icon="document-text"
            title="Terms of Service"
            subtitle="Read our terms and conditions"
            onPress={() => {}}
          />

          <MenuItem
            icon="lock-closed"
            title="Privacy Policy"
            subtitle="How we protect your data"
            onPress={() => {}}
          />

          <MenuItem
            icon="code-slash"
            title="Open Source Licenses"
            subtitle="Third-party libraries and licenses"
            onPress={() => {}}
          />
        </View>

        {/* Logout */}
        <View className="px-6 pb-6">
          <TouchableOpacity
            onPress={logout}
            className="bg-red-50 rounded-xl p-4 border border-red-200"
          >
            <View className="flex-row items-center">
              <View className="w-10 h-10 bg-red-100 rounded-full items-center justify-center mr-4">
                <Ionicons name="log-out" size={20} color={COLORS.error} />
              </View>
              <Text className="text-base font-semibold text-red-600">Logout</Text>
            </View>
          </TouchableOpacity>
        </View>

        {/* Bottom Spacing */}
        <View className="h-6" />
      </ScrollView>
    </SafeAreaView>
  );
};

export default MoreScreen;

