// Claim Process Screen for SafeBill application

import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Alert,
  TextInput,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation, useRoute } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { RouteProp } from '@react-navigation/native';

import { RootStackParamList } from '../types';
import { COLORS, SIZES, SPACING } from '../constants';
import { Product, Warranty, ClaimProcess } from '../types';
import storageService from '../services/storageService';
import { formatDate, generateId } from '../utils';

type ClaimProcessNavigationProp = StackNavigationProp<RootStackParamList, 'ClaimProcess'>;
type ClaimProcessRouteProp = RouteProp<RootStackParamList, 'ClaimProcess'>;

const ClaimProcessScreen: React.FC = () => {
  const navigation = useNavigation<ClaimProcessNavigationProp>();
  const route = useRoute<ClaimProcessRouteProp>();
  const { productId, warrantyId } = route.params;

  const [product, setProduct] = useState<Product | null>(null);
  const [warranty, setWarranty] = useState<Warranty | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [claimData, setClaimData] = useState({
    type: 'repair' as 'repair' | 'replacement' | 'refund',
    description: '',
    issue: '',
    expectedResolution: '',
  });

  useEffect(() => {
    loadData();
  }, [productId, warrantyId]);

  const loadData = async () => {
    try {
      setIsLoading(true);
      const [products, warranties] = await Promise.all([
        storageService.getProducts(),
        storageService.getWarranties(),
      ]);
      
      const productData = products.find(p => p.id === productId);
      const warrantyData = warranties.find(w => w.id === warrantyId);
      
      if (!productData || !warrantyData) {
        Alert.alert('Error', 'Product or warranty not found');
        navigation.goBack();
        return;
      }

      setProduct(productData);
      setWarranty(warrantyData);
    } catch (error) {
      console.error('Failed to load data:', error);
      Alert.alert('Error', 'Failed to load data. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const submitClaim = async () => {
    if (!product || !warranty) return;

    try {
      const claim: ClaimProcess = {
        id: generateId(),
        productId: product.id,
        warrantyId: warranty.id,
        type: claimData.type,
        status: 'draft',
        description: claimData.description,
        issue: claimData.issue,
        expectedResolution: claimData.expectedResolution,
        submittedDate: new Date(),
        lastUpdated: new Date(),
        requiredDocuments: [
          'Original invoice/receipt',
          'Warranty card',
          'Product photos showing the issue',
          'Proof of purchase',
        ],
        submittedDocuments: [],
      };

      // In a real app, you would save this to your backend
      Alert.alert(
        'Claim Submitted',
        'Your warranty claim has been submitted successfully. You will receive a confirmation email shortly.',
        [
          {
            text: 'OK',
            onPress: () => navigation.goBack(),
          },
        ]
      );
    } catch (error) {
      console.error('Failed to submit claim:', error);
      Alert.alert('Error', 'Failed to submit claim. Please try again.');
    }
  };

  const ClaimTypeButton = ({ 
    type, 
    title, 
    description, 
    icon 
  }: {
    type: 'repair' | 'replacement' | 'refund';
    title: string;
    description: string;
    icon: keyof typeof Ionicons.glyphMap;
  }) => (
    <TouchableOpacity
      onPress={() => setClaimData(prev => ({ ...prev, type }))}
      className={`rounded-xl p-4 mb-3 border-2 ${
        claimData.type === type
          ? 'border-primary-600 bg-primary-50'
          : 'border-gray-200 bg-white'
      }`}
    >
      <View className="flex-row items-center">
        <View className={`w-12 h-12 rounded-full items-center justify-center mr-4 ${
          claimData.type === type ? 'bg-primary-600' : 'bg-gray-100'
        }`}>
          <Ionicons 
            name={icon} 
            size={24} 
            color={claimData.type === type ? 'white' : COLORS.gray[600]} 
          />
        </View>
        <View className="flex-1">
          <Text className={`text-base font-semibold ${
            claimData.type === type ? 'text-primary-600' : 'text-gray-900'
          }`}>
            {title}
          </Text>
          <Text className="text-sm text-gray-600">{description}</Text>
        </View>
        {claimData.type === type && (
          <Ionicons name="checkmark-circle" size={24} color={COLORS.primary[600]} />
        )}
      </View>
    </TouchableOpacity>
  );

  const InputField = ({ 
    label, 
    value, 
    onChangeText, 
    placeholder, 
    multiline = false,
    numberOfLines = 1 
  }: {
    label: string;
    value: string;
    onChangeText: (text: string) => void;
    placeholder: string;
    multiline?: boolean;
    numberOfLines?: number;
  }) => (
    <View className="mb-4">
      <Text className="text-sm font-medium text-gray-700 mb-2">{label}</Text>
      <TextInput
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        className="bg-gray-100 rounded-xl px-4 py-3 text-gray-900"
        placeholderTextColor={COLORS.gray[400]}
        multiline={multiline}
        numberOfLines={numberOfLines}
        textAlignVertical={multiline ? 'top' : 'center'}
      />
    </View>
  );

  if (isLoading || !product || !warranty) {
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
        {/* Product Info */}
        <View className="bg-white px-6 py-4 mb-6">
          <Text className="text-lg font-semibold text-gray-900 mb-2">{product.name}</Text>
          <Text className="text-sm text-gray-600 mb-1">{product.brand} • {product.category}</Text>
          <Text className="text-sm text-gray-500">
            Warranty: {formatDate(warranty.startDate)} - {formatDate(warranty.endDate)}
          </Text>
        </View>

        {/* Claim Type Selection */}
        <View className="px-6 mb-6">
          <Text className="text-lg font-semibold text-gray-900 mb-4">Select Claim Type</Text>
          
          <ClaimTypeButton
            type="repair"
            title="Repair"
            description="Get the product repaired under warranty"
            icon="construct"
          />
          
          <ClaimTypeButton
            type="replacement"
            title="Replacement"
            description="Replace the product with a new one"
            icon="refresh"
          />
          
          <ClaimTypeButton
            type="refund"
            title="Refund"
            description="Get a full or partial refund"
            icon="card"
          />
        </View>

        {/* Claim Details */}
        <View className="px-6 mb-6">
          <Text className="text-lg font-semibold text-gray-900 mb-4">Claim Details</Text>
          
          <View className="bg-white rounded-xl p-4 shadow-sm border border-gray-100">
            <InputField
              label="Issue Description"
              value={claimData.issue}
              onChangeText={(text) => setClaimData(prev => ({ ...prev, issue: text }))}
              placeholder="Describe the issue with your product"
              multiline
              numberOfLines={3}
            />

            <InputField
              label="Expected Resolution"
              value={claimData.expectedResolution}
              onChangeText={(text) => setClaimData(prev => ({ ...prev, expectedResolution: text }))}
              placeholder="What resolution are you expecting?"
              multiline
              numberOfLines={2}
            />

            <InputField
              label="Additional Details"
              value={claimData.description}
              onChangeText={(text) => setClaimData(prev => ({ ...prev, description: text }))}
              placeholder="Any additional information that might help"
              multiline
              numberOfLines={3}
            />
          </View>
        </View>

        {/* Required Documents */}
        <View className="px-6 mb-6">
          <Text className="text-lg font-semibold text-gray-900 mb-4">Required Documents</Text>
          
          <View className="bg-white rounded-xl p-4 shadow-sm border border-gray-100">
            <Text className="text-sm text-gray-600 mb-3">
              Please ensure you have the following documents ready:
            </Text>
            
            {[
              'Original invoice/receipt',
              'Warranty card',
              'Product photos showing the issue',
              'Proof of purchase',
            ].map((doc, index) => (
              <View key={index} className="flex-row items-center mb-2">
                <Ionicons name="document" size={16} color={COLORS.primary[600]} />
                <Text className="text-sm text-gray-700 ml-2">{doc}</Text>
              </View>
            ))}
          </View>
        </View>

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

        {/* Submit Button */}
        <View className="px-6 pb-6">
          <TouchableOpacity
            onPress={submitClaim}
            disabled={!claimData.issue.trim() || !claimData.expectedResolution.trim()}
            className={`rounded-xl p-4 ${
              claimData.issue.trim() && claimData.expectedResolution.trim()
                ? 'bg-primary-600'
                : 'bg-gray-300'
            }`}
          >
            <Text className="text-white font-semibold text-center text-lg">
              Submit Claim
            </Text>
          </TouchableOpacity>
        </View>

        {/* Bottom Spacing */}
        <View className="h-6" />
      </ScrollView>
    </SafeAreaView>
  );
};

export default ClaimProcessScreen;

