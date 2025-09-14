// Digital Locker Screen for SafeBill application

import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  RefreshControl,
  Alert,
  TextInput,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';

import { RootStackParamList } from '../types';
import { COLORS, SIZES, SPACING } from '../constants';
import { Product, Warranty, Document } from '../types';
import storageService from '../services/storageService';
import { formatDate, formatCurrency, searchProducts } from '../utils';

type DigitalLockerNavigationProp = StackNavigationProp<RootStackParamList, 'Main'>;

const DigitalLockerScreen: React.FC = () => {
  const navigation = useNavigation<DigitalLockerNavigationProp>();
  const [products, setProducts] = useState<Product[]>([]);
  const [warranties, setWarranties] = useState<Warranty[]>([]);
  const [documents, setDocuments] = useState<Document[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('All');

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setIsLoading(true);
      const [productsData, warrantiesData, documentsData] = await Promise.all([
        storageService.getProducts(),
        storageService.getWarranties(),
        storageService.getDocuments(),
      ]);
      
      setProducts(productsData);
      setWarranties(warrantiesData);
      setDocuments(documentsData);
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

  const filteredProducts = searchQuery 
    ? searchProducts(products, searchQuery)
    : products.filter(product => 
        selectedCategory === 'All' || product.category === selectedCategory
      );

  const categories = ['All', ...new Set(products.map(p => p.category))];

  const ProductCard = ({ product }: { product: Product }) => {
    const productWarranties = warranties.filter(w => w.productId === product.id);
    const productDocuments = documents.filter(d => d.productId === product.id);

    return (
      <TouchableOpacity
        onPress={() => navigation.navigate('ProductDetail', { productId: product.id })}
        className="bg-white rounded-xl p-4 mb-3 shadow-sm border border-gray-100"
      >
        <View className="flex-row items-start justify-between mb-3">
          <View className="flex-1">
            <Text className="text-lg font-semibold text-gray-900 mb-1">{product.name}</Text>
            <Text className="text-sm text-gray-600 mb-2">{product.brand} • {product.category}</Text>
            {product.model && (
              <Text className="text-xs text-gray-500">Model: {product.model}</Text>
            )}
          </View>
          <View className="items-end">
            <Text className="text-lg font-bold text-primary-600">{formatCurrency(product.price)}</Text>
            <Text className="text-xs text-gray-500">{formatDate(product.purchaseDate)}</Text>
          </View>
        </View>

        <View className="flex-row items-center justify-between pt-3 border-t border-gray-100">
          <View className="flex-row items-center space-x-4">
            <View className="flex-row items-center">
              <Ionicons name="shield-checkmark" size={16} color={COLORS.success} />
              <Text className="text-xs text-gray-600 ml-1">{productWarranties.length} warranty</Text>
            </View>
            <View className="flex-row items-center">
              <Ionicons name="document" size={16} color={COLORS.primary[600]} />
              <Text className="text-xs text-gray-600 ml-1">{productDocuments.length} docs</Text>
            </View>
          </View>
          <Ionicons name="chevron-forward" size={20} color={COLORS.gray[400]} />
        </View>
      </TouchableOpacity>
    );
  };

  const CategoryFilter = ({ category }: { category: string }) => (
    <TouchableOpacity
      onPress={() => setSelectedCategory(category)}
      className={`px-4 py-2 rounded-full mr-2 ${
        selectedCategory === category
          ? 'bg-primary-600'
          : 'bg-gray-100'
      }`}
    >
      <Text className={`text-sm font-medium ${
        selectedCategory === category
          ? 'text-white'
          : 'text-gray-700'
      }`}>
        {category}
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
      {/* Search Bar */}
      <View className="bg-white px-6 py-4 border-b border-gray-200">
        <View className="flex-row items-center bg-gray-100 rounded-xl px-4 py-3">
          <Ionicons name="search" size={20} color={COLORS.gray[400]} />
          <TextInput
            value={searchQuery}
            onChangeText={setSearchQuery}
            placeholder="Search products..."
            className="flex-1 ml-3 text-gray-900"
            placeholderTextColor={COLORS.gray[400]}
          />
          {searchQuery.length > 0 && (
            <TouchableOpacity onPress={() => setSearchQuery('')}>
              <Ionicons name="close-circle" size={20} color={COLORS.gray[400]} />
            </TouchableOpacity>
          )}
        </View>
      </View>

      <ScrollView
        className="flex-1"
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
      >
        {/* Category Filters */}
        <View className="px-6 py-4">
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            {categories.map((category) => (
              <CategoryFilter key={category} category={category} />
            ))}
          </ScrollView>
        </View>

        {/* Stats */}
        <View className="px-6 mb-4">
          <View className="bg-white rounded-xl p-4 shadow-sm border border-gray-100">
            <View className="flex-row justify-between">
              <View className="items-center">
                <Text className="text-2xl font-bold text-primary-600">{products.length}</Text>
                <Text className="text-sm text-gray-600">Products</Text>
              </View>
              <View className="items-center">
                <Text className="text-2xl font-bold text-success">{warranties.length}</Text>
                <Text className="text-sm text-gray-600">Warranties</Text>
              </View>
              <View className="items-center">
                <Text className="text-2xl font-bold text-warning">{documents.length}</Text>
                <Text className="text-sm text-gray-600">Documents</Text>
              </View>
            </View>
          </View>
        </View>

        {/* Products List */}
        <View className="px-6 pb-6">
          <View className="flex-row items-center justify-between mb-4">
            <Text className="text-lg font-semibold text-gray-900">
              {filteredProducts.length} Product{filteredProducts.length !== 1 ? 's' : ''}
            </Text>
            <TouchableOpacity
              onPress={() => navigation.navigate('DocumentScanner')}
              className="bg-primary-600 rounded-xl px-4 py-2 flex-row items-center"
            >
              <Ionicons name="add" size={16} color="white" />
              <Text className="text-white font-medium ml-1">Add Product</Text>
            </TouchableOpacity>
          </View>

          {filteredProducts.length > 0 ? (
            filteredProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))
          ) : (
            <View className="bg-white rounded-xl p-8 items-center">
              <Ionicons name="cube-outline" size={48} color={COLORS.gray[400]} />
              <Text className="text-lg font-semibold text-gray-700 mt-4 mb-2">
                {searchQuery ? 'No products found' : 'No products yet'}
              </Text>
              <Text className="text-gray-500 text-center mb-6">
                {searchQuery 
                  ? 'Try adjusting your search terms'
                  : 'Start by scanning your first warranty document'
                }
              </Text>
              {!searchQuery && (
                <TouchableOpacity
                  onPress={() => navigation.navigate('DocumentScanner')}
                  className="bg-primary-600 rounded-xl px-6 py-3"
                >
                  <Text className="text-white font-semibold">Scan Document</Text>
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

export default DigitalLockerScreen;

