// Reminders Screen for SafeBill application

import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  RefreshControl,
  Alert,
  Switch,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';

import { RootStackParamList } from '../types';
import { COLORS, SIZES, SPACING } from '../constants';
import { Reminder, Product, Warranty } from '../types';
import storageService from '../services/storageService';
import { formatDate, getDaysUntilExpiry } from '../utils';

type RemindersNavigationProp = StackNavigationProp<RootStackParamList, 'Main'>;

const RemindersScreen: React.FC = () => {
  const navigation = useNavigation<RemindersNavigationProp>();
  const [reminders, setReminders] = useState<Reminder[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [warranties, setWarranties] = useState<Warranty[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [filter, setFilter] = useState<'all' | 'active' | 'read'>('all');

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setIsLoading(true);
      const [remindersData, productsData, warrantiesData] = await Promise.all([
        storageService.getReminders(),
        storageService.getProducts(),
        storageService.getWarranties(),
      ]);
      
      setReminders(remindersData);
      setProducts(productsData);
      setWarranties(warrantiesData);
    } catch (error) {
      console.error('Failed to load data:', error);
      Alert.alert('Error', 'Failed to load data. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadData();
    setRefreshing(false);
  };

  const filteredReminders = reminders.filter(reminder => {
    if (filter === 'active') return reminder.isActive;
    if (filter === 'read') return reminder.isRead;
    return true;
  });

  const markAsRead = async (reminderId: string) => {
    try {
      await storageService.updateReminder(reminderId, { isRead: true });
      setReminders(prev => 
        prev.map(r => r.id === reminderId ? { ...r, isRead: true } : r)
      );
    } catch (error) {
      console.error('Failed to mark reminder as read:', error);
    }
  };

  const toggleReminder = async (reminderId: string, isActive: boolean) => {
    try {
      await storageService.updateReminder(reminderId, { isActive });
      setReminders(prev => 
        prev.map(r => r.id === reminderId ? { ...r, isActive } : r)
      );
    } catch (error) {
      console.error('Failed to toggle reminder:', error);
    }
  };

  const deleteReminder = async (reminderId: string) => {
    Alert.alert(
      'Delete Reminder',
      'Are you sure you want to delete this reminder?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              await storageService.deleteReminder(reminderId);
              setReminders(prev => prev.filter(r => r.id !== reminderId));
            } catch (error) {
              console.error('Failed to delete reminder:', error);
              Alert.alert('Error', 'Failed to delete reminder. Please try again.');
            }
          },
        },
      ]
    );
  };

  const getReminderIcon = (type: string) => {
    switch (type) {
      case 'expiry':
        return 'time-outline';
      case 'service':
        return 'construct-outline';
      case 'claim':
        return 'document-text-outline';
      case 'renewal':
        return 'refresh-outline';
      default:
        return 'notifications-outline';
    }
  };

  const getReminderColor = (type: string) => {
    switch (type) {
      case 'expiry':
        return COLORS.error;
      case 'service':
        return COLORS.warning;
      case 'claim':
        return COLORS.primary[600];
      case 'renewal':
        return COLORS.success;
      default:
        return COLORS.gray[500];
    }
  };

  const ReminderCard = ({ reminder }: { reminder: Reminder }) => {
    const product = products.find(p => p.id === reminder.productId);
    const warranty = warranties.find(w => w.id === reminder.warrantyId);
    const daysUntil = getDaysUntilExpiry(reminder.dueDate);

    return (
      <View className={`bg-white rounded-xl p-4 mb-3 shadow-sm border ${
        reminder.isRead ? 'border-gray-100' : 'border-primary-200'
      }`}>
        <View className="flex-row items-start justify-between mb-3">
          <View className="flex-row items-start flex-1">
            <View 
              className="w-10 h-10 rounded-full items-center justify-center mr-3"
              style={{ backgroundColor: getReminderColor(reminder.type) + '20' }}
            >
              <Ionicons 
                name={getReminderIcon(reminder.type) as any} 
                size={20} 
                color={getReminderColor(reminder.type)} 
              />
            </View>
            <View className="flex-1">
              <Text className="text-base font-semibold text-gray-900 mb-1">
                {reminder.title}
              </Text>
              <Text className="text-sm text-gray-600 mb-2">
                {reminder.message}
              </Text>
              {product && (
                <Text className="text-xs text-gray-500 mb-1">
                  Product: {product.name}
                </Text>
              )}
              <Text className="text-xs text-gray-500">
                Due: {formatDate(reminder.dueDate)} 
                {daysUntil > 0 && ` (${daysUntil} days)`}
                {daysUntil === 0 && ' (Today)'}
                {daysUntil < 0 && ` (${Math.abs(daysUntil)} days ago)`}
              </Text>
            </View>
          </View>
          <View className="items-end">
            <Switch
              value={reminder.isActive}
              onValueChange={(value) => toggleReminder(reminder.id, value)}
              trackColor={{ false: COLORS.gray[300], true: COLORS.primary[200] }}
              thumbColor={reminder.isActive ? COLORS.primary[600] : COLORS.gray[400]}
            />
          </View>
        </View>

        <View className="flex-row items-center justify-between pt-3 border-t border-gray-100">
          <View className="flex-row items-center space-x-4">
            {!reminder.isRead && (
              <TouchableOpacity
                onPress={() => markAsRead(reminder.id)}
                className="flex-row items-center"
              >
                <Ionicons name="checkmark-circle-outline" size={16} color={COLORS.success} />
                <Text className="text-xs text-success ml-1">Mark as Read</Text>
              </TouchableOpacity>
            )}
            {warranty && (
              <TouchableOpacity
                onPress={() => navigation.navigate('WarrantyDetail', { warrantyId: warranty.id })}
                className="flex-row items-center"
              >
                <Ionicons name="eye-outline" size={16} color={COLORS.primary[600]} />
                <Text className="text-xs text-primary-600 ml-1">View Warranty</Text>
              </TouchableOpacity>
            )}
          </View>
          <TouchableOpacity
            onPress={() => deleteReminder(reminder.id)}
            className="p-1"
          >
            <Ionicons name="trash-outline" size={16} color={COLORS.error} />
          </TouchableOpacity>
        </View>
      </View>
    );
  };

  const FilterButton = ({ filterType, label }: { filterType: typeof filter; label: string }) => (
    <TouchableOpacity
      onPress={() => setFilter(filterType)}
      className={`px-4 py-2 rounded-full mr-2 ${
        filter === filterType
          ? 'bg-primary-600'
          : 'bg-gray-100'
      }`}
    >
      <Text className={`text-sm font-medium ${
        filter === filterType
          ? 'text-white'
          : 'text-gray-700'
      }`}>
        {label}
      </Text>
    </TouchableOpacity>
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
      {/* Header */}
      <View className="bg-white px-6 py-4 border-b border-gray-200">
        <Text className="text-lg font-semibold text-gray-900">Reminders</Text>
        <Text className="text-sm text-gray-600">Manage your warranty and service reminders</Text>
      </View>

      <ScrollView
        className="flex-1"
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
      >
        {/* Filters */}
        <View className="px-6 py-4">
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            <FilterButton filterType="all" label="All" />
            <FilterButton filterType="active" label="Active" />
            <FilterButton filterType="read" label="Read" />
          </ScrollView>
        </View>

        {/* Stats */}
        <View className="px-6 mb-4">
          <View className="bg-white rounded-xl p-4 shadow-sm border border-gray-100">
            <View className="flex-row justify-between">
              <View className="items-center">
                <Text className="text-2xl font-bold text-primary-600">
                  {reminders.filter(r => r.isActive).length}
                </Text>
                <Text className="text-sm text-gray-600">Active</Text>
              </View>
              <View className="items-center">
                <Text className="text-2xl font-bold text-success">
                  {reminders.filter(r => r.isRead).length}
                </Text>
                <Text className="text-sm text-gray-600">Read</Text>
              </View>
              <View className="items-center">
                <Text className="text-2xl font-bold text-warning">
                  {reminders.filter(r => !r.isRead && r.isActive).length}
                </Text>
                <Text className="text-sm text-gray-600">Unread</Text>
              </View>
            </View>
          </View>
        </View>

        {/* Reminders List */}
        <View className="px-6 pb-6">
          <View className="flex-row items-center justify-between mb-4">
            <Text className="text-lg font-semibold text-gray-900">
              {filteredReminders.length} Reminder{filteredReminders.length !== 1 ? 's' : ''}
            </Text>
          </View>

          {filteredReminders.length > 0 ? (
            filteredReminders.map((reminder) => (
              <ReminderCard key={reminder.id} reminder={reminder} />
            ))
          ) : (
            <View className="bg-white rounded-xl p-8 items-center">
              <Ionicons name="notifications-outline" size={48} color={COLORS.gray[400]} />
              <Text className="text-lg font-semibold text-gray-700 mt-4 mb-2">
                No reminders found
              </Text>
              <Text className="text-gray-500 text-center mb-6">
                {filter === 'all' 
                  ? 'You don\'t have any reminders yet. Add products to get started.'
                  : `No ${filter} reminders found.`
                }
              </Text>
              {filter === 'all' && (
                <TouchableOpacity
                  onPress={() => navigation.navigate('DocumentScanner')}
                  className="bg-primary-600 rounded-xl px-6 py-3"
                >
                  <Text className="text-white font-semibold">Add Product</Text>
                </TouchableOpacity>
              )}
            </View>
          )}
        </View>

        {/* Bottom Spacing */}
        <View className="h-6" />
      </ScrollView>
    </SafeAreaView>
  );
};

export default RemindersScreen;

