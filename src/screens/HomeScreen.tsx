// Home Screen for SafeBill application

import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  RefreshControl,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';

import { RootStackParamList } from '../types';
import { COLORS, SIZES, SPACING } from '../constants';
import { Product, Warranty, Reminder } from '../types';
import storageService from '../services/storageService';
import { formatDate, getDaysUntilExpiry, isWarrantyExpiringSoon } from '../utils';

type HomeScreenNavigationProp = StackNavigationProp<RootStackParamList, 'Main'>;

const HomeScreen: React.FC = () => {
  const navigation = useNavigation<HomeScreenNavigationProp>();
  const [products, setProducts] = useState<Product[]>([]);
  const [warranties, setWarranties] = useState<Warranty[]>([]);
  const [reminders, setReminders] = useState<Reminder[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setIsLoading(true);
      const [productsData, warrantiesData, remindersData] = await Promise.all([
        storageService.getProducts(),
        storageService.getWarranties(),
        storageService.getReminders(),
      ]);
      
      setProducts(productsData);
      setWarranties(warrantiesData);
      setReminders(remindersData);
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

  const expiringWarranties = warranties.filter(warranty => 
    isWarrantyExpiringSoon(warranty, 30)
  );

  const recentProducts = products.slice(0, 3);
  const upcomingReminders = reminders
    .filter(reminder => reminder.isActive && !reminder.isRead)
    .slice(0, 3);

  const QuickActionButton = ({ 
    icon, 
    title, 
    onPress, 
    color = COLORS.primary[600] 
  }: {
    icon: keyof typeof Ionicons.glyphMap;
    title: string;
    onPress: () => void;
    color?: string;
  }) => (
    <TouchableOpacity
      onPress={onPress}
      className="flex-1 bg-white rounded-xl p-4 items-center mx-2 shadow-sm border border-gray-100"
      style={{ minHeight: 100 }}
    >
      <View className="w-12 h-12 rounded-full items-center justify-center mb-2" style={{ backgroundColor: color + '20' }}>
        <Ionicons name={icon} size={24} color={color} />
      </View>
      <Text className="text-sm font-medium text-gray-700 text-center">{title}</Text>
    </TouchableOpacity>
  );

  const ProductCard = ({ product }: { product: Product }) => {
    const productWarranties = warranties.filter(w => w.productId === product.id);
    const hasExpiringWarranty = productWarranties.some(w => isWarrantyExpiringSoon(w, 30));

    return (
      <TouchableOpacity
        onPress={() => navigation.navigate('ProductDetail', { productId: product.id })}
        className="bg-white rounded-xl p-4 mb-3 shadow-sm border border-gray-100"
      >
        <View className="flex-row items-center justify-between mb-2">
          <Text className="text-lg font-semibold text-gray-900 flex-1">{product.name}</Text>
          {hasExpiringWarranty && (
            <View className="bg-warning rounded-full px-2 py-1">
              <Text className="text-xs font-medium text-white">Expiring Soon</Text>
            </View>
          )}
        </View>
        <Text className="text-sm text-gray-600 mb-2">{product.brand} • {product.category}</Text>
        <Text className="text-sm text-gray-500">
          Purchased: {formatDate(product.purchaseDate)} • {productWarranties.length} warranty{productWarranties.length !== 1 ? 'ies' : ''}
        </Text>
      </TouchableOpacity>
    );
  };

  const ReminderCard = ({ reminder }: { reminder: Reminder }) => (
    <TouchableOpacity
      onPress={() => {
        // Navigate to relevant screen based on reminder type
        if (reminder.type === 'expiry') {
          navigation.navigate('WarrantyDetail', { warrantyId: reminder.warrantyId });
        }
      }}
      className="bg-white rounded-xl p-4 mb-3 shadow-sm border border-gray-100"
    >
      <View className="flex-row items-center justify-between mb-2">
        <Text className="text-base font-semibold text-gray-900">{reminder.title}</Text>
        <Text className="text-xs text-gray-500">{formatDate(reminder.dueDate, 'time')}</Text>
      </View>
      <Text className="text-sm text-gray-600">{reminder.message}</Text>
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
      <ScrollView
        className="flex-1"
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
      >
        {/* Header */}
        <View className="bg-primary-600 px-6 py-6">
          <Text className="text-2xl font-bold text-white mb-1">Welcome to SafeBill</Text>
          <Text className="text-primary-100">Your AI-powered warranty manager</Text>
        </View>

        {/* Quick Actions */}
        <View className="px-6 py-6">
          <Text className="text-lg font-semibold text-gray-900 mb-4">Quick Actions</Text>
          <View className="flex-row">
            <QuickActionButton
              icon="camera"
              title="Scan Document"
              onPress={() => navigation.navigate('DocumentScanner')}
            />
            <QuickActionButton
              icon="chatbubble"
              title="AI Assistant"
              onPress={() => navigation.navigate('AIChat')}
            />
            <QuickActionButton
              icon="add-circle"
              title="Add Product"
              onPress={() => {
                // Navigate to add product screen or show modal
                Alert.alert('Add Product', 'This feature will be implemented soon!');
              }}
            />
          </View>
        </View>

        {/* Stats Cards */}
        <View className="px-6 mb-6">
          <View className="flex-row justify-between">
            <View className="bg-white rounded-xl p-4 flex-1 mr-2 shadow-sm border border-gray-100">
              <Text className="text-2xl font-bold text-primary-600">{products.length}</Text>
              <Text className="text-sm text-gray-600">Products</Text>
            </View>
            <View className="bg-white rounded-xl p-4 flex-1 mx-1 shadow-sm border border-gray-100">
              <Text className="text-2xl font-bold text-success">{warranties.length}</Text>
              <Text className="text-sm text-gray-600">Warranties</Text>
            </View>
            <View className="bg-white rounded-xl p-4 flex-1 ml-2 shadow-sm border border-gray-100">
              <Text className="text-2xl font-bold text-warning">{expiringWarranties.length}</Text>
              <Text className="text-sm text-gray-600">Expiring Soon</Text>
            </View>
          </View>
        </View>

        {/* Recent Products */}
        {recentProducts.length > 0 && (
          <View className="px-6 mb-6">
            <View className="flex-row items-center justify-between mb-4">
              <Text className="text-lg font-semibold text-gray-900">Recent Products</Text>
              <TouchableOpacity onPress={() => navigation.navigate('DigitalLocker')}>
                <Text className="text-primary-600 font-medium">View All</Text>
              </TouchableOpacity>
            </View>
            {recentProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </View>
        )}

        {/* Upcoming Reminders */}
        {upcomingReminders.length > 0 && (
          <View className="px-6 mb-6">
            <View className="flex-row items-center justify-between mb-4">
              <Text className="text-lg font-semibold text-gray-900">Upcoming Reminders</Text>
              <TouchableOpacity onPress={() => navigation.navigate('Reminders')}>
                <Text className="text-primary-600 font-medium">View All</Text>
              </TouchableOpacity>
            </View>
            {upcomingReminders.map((reminder) => (
              <ReminderCard key={reminder.id} reminder={reminder} />
            ))}
          </View>
        )}

        {/* Empty State */}
        {products.length === 0 && (
          <View className="px-6 py-12 items-center">
            <View className="w-20 h-20 bg-primary-100 rounded-full items-center justify-center mb-4">
              <Ionicons name="cube-outline" size={40} color={COLORS.primary[600]} />
            </View>
            <Text className="text-lg font-semibold text-gray-900 mb-2">No Products Yet</Text>
            <Text className="text-gray-600 text-center mb-6">
              Start by scanning your first warranty document or adding a product manually.
            </Text>
            <TouchableOpacity
              onPress={() => navigation.navigate('DocumentScanner')}
              className="bg-primary-600 rounded-xl px-6 py-3"
            >
              <Text className="text-white font-semibold">Scan Document</Text>
            </TouchableOpacity>
          </View>
        )}

        {/* Bottom Spacing */}
        <View className="h-6" />
      </ScrollView>
    </SafeAreaView>
  );
};

export default HomeScreen;

