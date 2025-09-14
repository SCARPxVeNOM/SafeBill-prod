// Warranty Detail Screen for SafeBill application

import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation, useRoute } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { RouteProp } from '@react-navigation/native';

import { RootStackParamList } from '../types';
import { COLORS, SIZES, SPACING } from '../constants';
import { Warranty, Product } from '../types';
import storageService from '../services/storageService';
import { formatDate, getDaysUntilExpiry, getWarrantyStatus } from '../utils';

type WarrantyDetailNavigationProp = StackNavigationProp<RootStackParamList, 'WarrantyDetail'>;
type WarrantyDetailRouteProp = RouteProp<RootStackParamList, 'WarrantyDetail'>;

const WarrantyDetailScreen: React.FC = () => {
  const navigation = useNavigation<WarrantyDetailNavigationProp>();
  const route = useRoute<WarrantyDetailRouteProp>();
  const { warrantyId } = route.params;

  const [warranty, setWarranty] = useState<Warranty | null>(null);
  const [product, setProduct] = useState<Product | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadWarrantyData();
  }, [warrantyId]);

  const loadWarrantyData = async () => {
    try {
      setIsLoading(true);
      const [warranties, products] = await Promise.all([
        storageService.getWarranties(),
        storageService.getProducts(),
      ]);
      
      const warrantyData = warranties.find(w => w.id === warrantyId);
      if (!warrantyData) {
        Alert.alert('Error', 'Warranty not found');
        navigation.goBack();
        return;
      }

      const productData = products.find(p => p.id === warrantyData.productId);
      
      setWarranty(warrantyData);
      setProduct(productData || null);
    } catch (error) {
      console.error('Failed to load warranty data:', error);
      Alert.alert('Error', 'Failed to load warranty data. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const deleteWarranty = () => {
    Alert.alert(
      'Delete Warranty',
      'Are you sure you want to delete this warranty?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              await storageService.deleteWarranty(warrantyId);
              navigation.goBack();
            } catch (error) {
              console.error('Failed to delete warranty:', error);
              Alert.alert('Error', 'Failed to delete warranty. Please try again.');
            }
          },
        },
      ]
    );
  };

  if (isLoading || !warranty) {
    return (
      <SafeAreaView className="flex-1 bg-gray-50">
        <View className="flex-1 items-center justify-center">
          <Text className="text-lg text-gray-600">Loading...</Text>
        </View>
      </SafeAreaView>
    );
  }

  const status = getWarrantyStatus(warranty);
  const daysUntilExpiry = getDaysUntilExpiry(warranty.endDate);

  return (
    <SafeAreaView className="flex-1 bg-gray-50">
      <ScrollView className="flex-1">
        {/* Warranty Header */}
        <View className="bg-white px-6 py-6 mb-6">
          <View className="flex-row items-start justify-between mb-4">
            <View className="flex-1">
              <Text className="text-2xl font-bold text-gray-900 mb-2 capitalize">
                {warranty.type} Warranty
              </Text>
              {product && (
                <Text className="text-lg text-gray-600 mb-1">{product.name}</Text>
              )}
            </View>
            <TouchableOpacity
              onPress={deleteWarranty}
              className="p-2"
            >
              <Ionicons name="trash-outline" size={20} color={COLORS.error} />
            </TouchableOpacity>
          </View>

          <View 
            className="rounded-xl p-4 mb-4"
            style={{ backgroundColor: status.color + '20' }}
          >
            <View className="flex-row items-center justify-between">
              <Text className="text-lg font-semibold" style={{ color: status.color }}>
                {status.status}
              </Text>
              <Text className="text-sm text-gray-600">
                {daysUntilExpiry > 0 
                  ? `${daysUntilExpiry} days remaining`
                  : daysUntilExpiry === 0 
                  ? 'Expires today'
                  : `Expired ${Math.abs(daysUntilExpiry)} days ago`
                }
              </Text>
            </View>
          </View>

          <View className="flex-row items-center justify-between">
            <View>
              <Text className="text-sm text-gray-500">Duration</Text>
              <Text className="text-lg font-semibold text-gray-900">
                {warranty.duration} months
              </Text>
            </View>
            <View className="items-end">
              <Text className="text-sm text-gray-500">Valid Until</Text>
              <Text className="text-lg font-semibold text-gray-900">
                {formatDate(warranty.endDate)}
              </Text>
            </View>
          </View>
        </View>

        {/* Warranty Details */}
        <View className="px-6 mb-6">
          <Text className="text-lg font-semibold text-gray-900 mb-4">Warranty Details</Text>
          
          <View className="bg-white rounded-xl p-4 shadow-sm border border-gray-100 mb-4">
            <Text className="text-base font-semibold text-gray-900 mb-3">Terms & Conditions</Text>
            <Text className="text-sm text-gray-600 leading-6">{warranty.terms}</Text>
          </View>

          <View className="bg-white rounded-xl p-4 shadow-sm border border-gray-100 mb-4">
            <Text className="text-base font-semibold text-gray-900 mb-3">What's Covered</Text>
            {warranty.coverage.map((item, index) => (
              <View key={index} className="flex-row items-start mb-2">
                <Ionicons name="checkmark-circle" size={16} color={COLORS.success} />
                <Text className="text-sm text-gray-600 ml-2 flex-1">{item}</Text>
              </View>
            ))}
          </View>

          <View className="bg-white rounded-xl p-4 shadow-sm border border-gray-100">
            <Text className="text-base font-semibold text-gray-900 mb-3">Exclusions</Text>
            {warranty.exclusions.map((item, index) => (
              <View key={index} className="flex-row items-start mb-2">
                <Ionicons name="close-circle" size={16} color={COLORS.error} />
                <Text className="text-sm text-gray-600 ml-2 flex-1">{item}</Text>
              </View>
            ))}
          </View>
        </View>

        {/* Service Centers */}
        {warranty.serviceCenters.length > 0 && (
          <View className="px-6 mb-6">
            <Text className="text-lg font-semibold text-gray-900 mb-4">Service Centers</Text>
            
            {warranty.serviceCenters.map((center, index) => (
              <View key={index} className="bg-white rounded-xl p-4 mb-3 shadow-sm border border-gray-100">
                <Text className="text-base font-semibold text-gray-900 mb-2">{center.name}</Text>
                <Text className="text-sm text-gray-600 mb-1">{center.address}</Text>
                <Text className="text-sm text-gray-600 mb-1">
                  {center.city}, {center.state} - {center.pincode}
                </Text>
                <Text className="text-sm text-gray-600 mb-2">Phone: {center.phone}</Text>
                {center.email && (
                  <Text className="text-sm text-gray-600">Email: {center.email}</Text>
                )}
              </View>
            ))}
          </View>
        )}

        {/* Contact Information */}
        <View className="px-6 mb-6">
          <Text className="text-lg font-semibold text-gray-900 mb-4">Contact Information</Text>
          
          <View className="bg-white rounded-xl p-4 shadow-sm border border-gray-100">
            <View className="space-y-3">
              <View className="flex-row items-center">
                <Ionicons name="call" size={20} color={COLORS.primary[600]} />
                <Text className="text-sm text-gray-900 ml-3">{warranty.contactInfo.phone}</Text>
              </View>
              
              {warranty.contactInfo.email && (
                <View className="flex-row items-center">
                  <Ionicons name="mail" size={20} color={COLORS.primary[600]} />
                  <Text className="text-sm text-gray-900 ml-3">{warranty.contactInfo.email}</Text>
                </View>
              )}
              
              {warranty.contactInfo.website && (
                <View className="flex-row items-center">
                  <Ionicons name="globe" size={20} color={COLORS.primary[600]} />
                  <Text className="text-sm text-gray-900 ml-3">{warranty.contactInfo.website}</Text>
                </View>
              )}
            </View>
          </View>
        </View>

        {/* Actions */}
        <View className="px-6 pb-6">
          <View className="space-y-3">
            <TouchableOpacity
              onPress={() => navigation.navigate('ClaimProcess', { 
                productId: warranty.productId, 
                warrantyId: warranty.id 
              })}
              className="bg-primary-600 rounded-xl p-4 flex-row items-center justify-center"
            >
              <Ionicons name="document-text" size={20} color="white" />
              <Text className="text-white font-semibold ml-2">Make a Claim</Text>
            </TouchableOpacity>
            
            <TouchableOpacity
              onPress={() => {
                // Navigate to AI chat with warranty context
                navigation.navigate('AIChat', { 
                  context: { 
                    productId: warranty.productId, 
                    warrantyId: warranty.id 
                  } 
                });
              }}
              className="bg-secondary-600 rounded-xl p-4 flex-row items-center justify-center"
            >
              <Ionicons name="chatbubble" size={20} color="white" />
              <Text className="text-white font-semibold ml-2">Ask AI Assistant</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Bottom Spacing */}
        <View className="h-6" />
      </ScrollView>
    </SafeAreaView>
  );
};

export default WarrantyDetailScreen;

