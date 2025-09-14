// Product Detail Screen for SafeBill application

import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Alert,
  Image,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation, useRoute } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { RouteProp } from '@react-navigation/native';

import { RootStackParamList } from '../types';
import { COLORS, SIZES, SPACING } from '../constants';
import { Product, Warranty, Document } from '../types';
import storageService from '../services/storageService';
import { formatDate, formatCurrency, getWarrantyStatus } from '../utils';

type ProductDetailNavigationProp = StackNavigationProp<RootStackParamList, 'ProductDetail'>;
type ProductDetailRouteProp = RouteProp<RootStackParamList, 'ProductDetail'>;

const ProductDetailScreen: React.FC = () => {
  const navigation = useNavigation<ProductDetailNavigationProp>();
  const route = useRoute<ProductDetailRouteProp>();
  const { productId } = route.params;

  const [product, setProduct] = useState<Product | null>(null);
  const [warranties, setWarranties] = useState<Warranty[]>([]);
  const [documents, setDocuments] = useState<Document[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadProductData();
  }, [productId]);

  const loadProductData = async () => {
    try {
      setIsLoading(true);
      const [products, warrantiesData, documentsData] = await Promise.all([
        storageService.getProducts(),
        storageService.getWarranties(),
        storageService.getDocuments(),
      ]);
      
      const productData = products.find(p => p.id === productId);
      if (!productData) {
        Alert.alert('Error', 'Product not found');
        navigation.goBack();
        return;
      }

      setProduct(productData);
      setWarranties(warrantiesData.filter(w => w.productId === productId));
      setDocuments(documentsData.filter(d => d.productId === productId));
    } catch (error) {
      console.error('Failed to load product data:', error);
      Alert.alert('Error', 'Failed to load product data. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const deleteProduct = () => {
    Alert.alert(
      'Delete Product',
      'Are you sure you want to delete this product and all associated data?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              await Promise.all([
                storageService.deleteProduct(productId),
                ...warranties.map(w => storageService.deleteWarranty(w.id)),
                ...documents.map(d => storageService.deleteDocument(d.id)),
              ]);
              navigation.goBack();
            } catch (error) {
              console.error('Failed to delete product:', error);
              Alert.alert('Error', 'Failed to delete product. Please try again.');
            }
          },
        },
      ]
    );
  };

  const WarrantyCard = ({ warranty }: { warranty: Warranty }) => {
    const status = getWarrantyStatus(warranty);
    
    return (
      <TouchableOpacity
        onPress={() => navigation.navigate('WarrantyDetail', { warrantyId: warranty.id })}
        className="bg-white rounded-xl p-4 mb-3 shadow-sm border border-gray-100"
      >
        <View className="flex-row items-center justify-between mb-3">
          <Text className="text-base font-semibold text-gray-900 capitalize">
            {warranty.type} Warranty
          </Text>
          <View 
            className="rounded-full px-3 py-1"
            style={{ backgroundColor: status.color + '20' }}
          >
            <Text 
              className="text-xs font-medium"
              style={{ color: status.color }}
            >
              {status.status}
            </Text>
          </View>
        </View>
        
        <Text className="text-sm text-gray-600 mb-2">
          Duration: {warranty.duration} months
        </Text>
        <Text className="text-sm text-gray-600 mb-2">
          Valid until: {formatDate(warranty.endDate)}
        </Text>
        <Text className="text-xs text-gray-500">
          {warranty.terms}
        </Text>
      </TouchableOpacity>
    );
  };

  const DocumentCard = ({ document }: { document: Document }) => (
    <TouchableOpacity className="bg-white rounded-xl p-4 mb-3 shadow-sm border border-gray-100">
      <View className="flex-row items-center">
        <View className="w-10 h-10 bg-primary-100 rounded-full items-center justify-center mr-4">
          <Ionicons name="document" size={20} color={COLORS.primary[600]} />
        </View>
        <View className="flex-1">
          <Text className="text-base font-semibold text-gray-900">{document.title}</Text>
          <Text className="text-sm text-gray-600 capitalize">
            {document.type.replace('_', ' ')} • {formatDate(document.uploadDate)}
          </Text>
        </View>
        <Ionicons name="chevron-forward" size={20} color={COLORS.gray[400]} />
      </View>
    </TouchableOpacity>
  );

  if (isLoading || !product) {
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
        {/* Product Header */}
        <View className="bg-white px-6 py-6 mb-6">
          <View className="flex-row items-start justify-between mb-4">
            <View className="flex-1">
              <Text className="text-2xl font-bold text-gray-900 mb-2">{product.name}</Text>
              <Text className="text-lg text-gray-600 mb-1">{product.brand}</Text>
              <Text className="text-sm text-gray-500">{product.category}</Text>
            </View>
            <TouchableOpacity
              onPress={deleteProduct}
              className="p-2"
            >
              <Ionicons name="trash-outline" size={20} color={COLORS.error} />
            </TouchableOpacity>
          </View>

          {product.imageUrl && (
            <Image
              source={{ uri: product.imageUrl }}
              className="w-full h-48 rounded-xl mb-4"
              resizeMode="cover"
            />
          )}

          <View className="flex-row items-center justify-between">
            <View>
              <Text className="text-3xl font-bold text-primary-600">
                {formatCurrency(product.price)}
              </Text>
              <Text className="text-sm text-gray-500">
                Purchased on {formatDate(product.purchaseDate)}
              </Text>
            </View>
            <View className="items-end">
              <Text className="text-sm text-gray-500">Store</Text>
              <Text className="text-base font-semibold text-gray-900">{product.store}</Text>
            </View>
          </View>
        </View>

        {/* Product Details */}
        <View className="px-6 mb-6">
          <Text className="text-lg font-semibold text-gray-900 mb-4">Product Details</Text>
          
          <View className="bg-white rounded-xl p-4 shadow-sm border border-gray-100">
            <View className="space-y-3">
              {product.model && (
                <View className="flex-row justify-between">
                  <Text className="text-sm text-gray-600">Model:</Text>
                  <Text className="text-sm font-medium text-gray-900">{product.model}</Text>
                </View>
              )}
              
              {product.serialNumber && (
                <View className="flex-row justify-between">
                  <Text className="text-sm text-gray-600">Serial Number:</Text>
                  <Text className="text-sm font-medium text-gray-900">{product.serialNumber}</Text>
                </View>
              )}
              
              <View className="flex-row justify-between">
                <Text className="text-sm text-gray-600">Category:</Text>
                <Text className="text-sm font-medium text-gray-900">{product.category}</Text>
              </View>
              
              <View className="flex-row justify-between">
                <Text className="text-sm text-gray-600">Purchase Date:</Text>
                <Text className="text-sm font-medium text-gray-900">{formatDate(product.purchaseDate)}</Text>
              </View>
              
              <View className="flex-row justify-between">
                <Text className="text-sm text-gray-600">Store:</Text>
                <Text className="text-sm font-medium text-gray-900">{product.store}</Text>
              </View>
              
              {product.storeLocation && (
                <View className="flex-row justify-between">
                  <Text className="text-sm text-gray-600">Location:</Text>
                  <Text className="text-sm font-medium text-gray-900">{product.storeLocation}</Text>
                </View>
              )}
            </View>
          </View>
        </View>

        {/* Warranties */}
        <View className="px-6 mb-6">
          <View className="flex-row items-center justify-between mb-4">
            <Text className="text-lg font-semibold text-gray-900">
              Warranties ({warranties.length})
            </Text>
            <TouchableOpacity
              onPress={() => {
                // Navigate to add warranty screen
                Alert.alert('Add Warranty', 'This feature will be implemented soon!');
              }}
              className="bg-primary-600 rounded-xl px-4 py-2"
            >
              <Text className="text-white font-medium">Add Warranty</Text>
            </TouchableOpacity>
          </View>

          {warranties.length > 0 ? (
            warranties.map((warranty) => (
              <WarrantyCard key={warranty.id} warranty={warranty} />
            ))
          ) : (
            <View className="bg-white rounded-xl p-8 items-center">
              <Ionicons name="shield-outline" size={48} color={COLORS.gray[400]} />
              <Text className="text-lg font-semibold text-gray-700 mt-4 mb-2">
                No Warranties
              </Text>
              <Text className="text-gray-500 text-center mb-6">
                Add warranty information to track coverage and expiry dates
              </Text>
              <TouchableOpacity
                onPress={() => {
                  // Navigate to add warranty screen
                  Alert.alert('Add Warranty', 'This feature will be implemented soon!');
                }}
                className="bg-primary-600 rounded-xl px-6 py-3"
              >
                <Text className="text-white font-semibold">Add Warranty</Text>
              </TouchableOpacity>
            </View>
          )}
        </View>

        {/* Documents */}
        <View className="px-6 mb-6">
          <View className="flex-row items-center justify-between mb-4">
            <Text className="text-lg font-semibold text-gray-900">
              Documents ({documents.length})
            </Text>
            <TouchableOpacity
              onPress={() => navigation.navigate('DocumentScanner')}
              className="bg-primary-600 rounded-xl px-4 py-2"
            >
              <Text className="text-white font-medium">Add Document</Text>
            </TouchableOpacity>
          </View>

          {documents.length > 0 ? (
            documents.map((document) => (
              <DocumentCard key={document.id} document={document} />
            ))
          ) : (
            <View className="bg-white rounded-xl p-8 items-center">
              <Ionicons name="document-outline" size={48} color={COLORS.gray[400]} />
              <Text className="text-lg font-semibold text-gray-700 mt-4 mb-2">
                No Documents
              </Text>
              <Text className="text-gray-500 text-center mb-6">
                Scan and store warranty documents, invoices, and manuals
              </Text>
              <TouchableOpacity
                onPress={() => navigation.navigate('DocumentScanner')}
                className="bg-primary-600 rounded-xl px-6 py-3"
              >
                <Text className="text-white font-semibold">Scan Document</Text>
              </TouchableOpacity>
            </View>
          )}
        </View>

        {/* Bottom Spacing */}
        <View className="h-6" />
      </ScrollView>
    </SafeAreaView>
  );
};

export default ProductDetailScreen;

