// Document Scanner Screen for SafeBill application

import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  Alert,
  Image,
  ScrollView,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import { useNavigation } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';

import { RootStackParamList } from '../types';
import { COLORS, SIZES, SPACING } from '../constants';
import { ExtractedData, Product, Warranty, Document } from '../types';
import ocrService from '../services/ocrService';
import aiService from '../services/aiService';
import storageService from '../services/storageService';
import { generateId, formatDate, formatCurrency } from '../utils';

type DocumentScannerNavigationProp = StackNavigationProp<RootStackParamList, 'DocumentScanner'>;

const DocumentScannerScreen: React.FC = () => {
  const navigation = useNavigation<DocumentScannerNavigationProp>();
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [extractedData, setExtractedData] = useState<ExtractedData | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [hasPermission, setHasPermission] = useState<boolean | null>(null);

  useEffect(() => {
    requestPermissions();
  }, []);

  const requestPermissions = async () => {
    try {
      const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
      setHasPermission(status === 'granted');
    } catch (error) {
      console.error('Failed to request permissions:', error);
      setHasPermission(false);
    }
  };

  const pickImage = async () => {
    try {
      if (!hasPermission) {
        Alert.alert(
          'Permission Required',
          'Please grant camera and photo library permissions to scan documents.',
          [{ text: 'OK', onPress: requestPermissions }]
        );
        return;
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        aspect: [4, 3],
        quality: 0.8,
      });

      if (!result.canceled && result.assets[0]) {
        setSelectedImage(result.assets[0].uri);
        setExtractedData(null);
      }
    } catch (error) {
      console.error('Failed to pick image:', error);
      Alert.alert('Error', 'Failed to select image. Please try again.');
    }
  };

  const takePhoto = async () => {
    try {
      const { status } = await ImagePicker.requestCameraPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert(
          'Permission Required',
          'Please grant camera permission to take photos.',
          [{ text: 'OK' }]
        );
        return;
      }

      const result = await ImagePicker.launchCameraAsync({
        allowsEditing: true,
        aspect: [4, 3],
        quality: 0.8,
      });

      if (!result.canceled && result.assets[0]) {
        setSelectedImage(result.assets[0].uri);
        setExtractedData(null);
      }
    } catch (error) {
      console.error('Failed to take photo:', error);
      Alert.alert('Error', 'Failed to take photo. Please try again.');
    }
  };

  const processDocument = async () => {
    if (!selectedImage) return;

    try {
      setIsProcessing(true);
      
      // Extract text using OCR
      const ocrResult = await ocrService.extractWarrantyData(selectedImage);
      setExtractedData(ocrResult);

      // If OCR confidence is low, try AI extraction
      if (ocrResult.confidence < 0.7) {
        try {
          const aiResult = await aiService.extractWarrantyData(ocrResult.text || '');
          setExtractedData(aiResult);
        } catch (aiError) {
          console.warn('AI extraction failed, using OCR result:', aiError);
        }
      }

    } catch (error) {
      console.error('Failed to process document:', error);
      Alert.alert('Error', 'Failed to process document. Please try again.');
    } finally {
      setIsProcessing(false);
    }
  };

  const saveProduct = async () => {
    if (!extractedData) return;

    try {
      const productId = generateId();
      const warrantyId = generateId();
      const documentId = generateId();

      // Create product
      const product: Product = {
        id: productId,
        name: extractedData.productName || 'Unknown Product',
        brand: extractedData.brand || 'Unknown Brand',
        category: 'Electronics', // Default category
        model: extractedData.model,
        serialNumber: extractedData.serialNumber,
        purchaseDate: extractedData.purchaseDate || new Date(),
        price: extractedData.price || 0,
        currency: 'INR',
        store: extractedData.store || 'Unknown Store',
        imageUrl: selectedImage,
      };

      // Create warranty
      const warranty: Warranty = {
        id: warrantyId,
        productId: productId,
        type: 'manufacturer',
        duration: extractedData.warrantyPeriod || 12,
        startDate: product.purchaseDate,
        endDate: new Date(product.purchaseDate.getTime() + (extractedData.warrantyPeriod || 12) * 30 * 24 * 60 * 60 * 1000),
        terms: extractedData.warrantyTerms || 'Standard warranty terms apply',
        coverage: ['Manufacturing defects', 'Parts and labor'],
        exclusions: ['Physical damage', 'Water damage', 'Unauthorized repairs'],
        serviceCenters: [],
        isActive: true,
        contactInfo: {
          phone: '1800-XXX-XXXX',
          email: 'support@brand.com',
        },
      };

      // Create document
      const document: Document = {
        id: documentId,
        productId: productId,
        type: 'invoice',
        title: 'Warranty Document',
        filePath: selectedImage,
        extractedText: extractedData.text,
        extractedData: extractedData,
        uploadDate: new Date(),
        fileSize: 0, // Would need to get actual file size
        mimeType: 'image/jpeg',
      };

      // Save to storage
      await Promise.all([
        storageService.addProduct(product),
        storageService.addWarranty(warranty),
        storageService.addDocument(document),
      ]);

      Alert.alert(
        'Success',
        'Product and warranty information saved successfully!',
        [
          {
            text: 'View Product',
            onPress: () => navigation.navigate('ProductDetail', { productId }),
          },
          { text: 'OK' },
        ]
      );

      // Reset form
      setSelectedImage(null);
      setExtractedData(null);

    } catch (error) {
      console.error('Failed to save product:', error);
      Alert.alert('Error', 'Failed to save product. Please try again.');
    }
  };

  const generateId = (): string => {
    return `id_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  };

  return (
    <SafeAreaView className="flex-1 bg-gray-50">
      <ScrollView className="flex-1">
        {/* Header */}
        <View className="bg-white px-6 py-4 border-b border-gray-200">
          <Text className="text-lg font-semibold text-gray-900">Scan Document</Text>
          <Text className="text-sm text-gray-600">Take a photo or select from gallery</Text>
        </View>

        {/* Image Selection */}
        <View className="px-6 py-6">
          {!selectedImage ? (
            <View className="bg-white rounded-xl p-8 items-center border-2 border-dashed border-gray-300">
              <Ionicons name="camera-outline" size={48} color={COLORS.gray[400]} />
              <Text className="text-lg font-medium text-gray-700 mt-4 mb-2">No Image Selected</Text>
              <Text className="text-sm text-gray-500 text-center mb-6">
                Take a photo or select an image from your gallery to scan warranty information
              </Text>
              
              <View className="flex-row space-x-4">
                <TouchableOpacity
                  onPress={takePhoto}
                  className="bg-primary-600 rounded-xl px-6 py-3 flex-row items-center"
                >
                  <Ionicons name="camera" size={20} color="white" />
                  <Text className="text-white font-semibold ml-2">Take Photo</Text>
                </TouchableOpacity>
                
                <TouchableOpacity
                  onPress={pickImage}
                  className="bg-gray-600 rounded-xl px-6 py-3 flex-row items-center"
                >
                  <Ionicons name="images" size={20} color="white" />
                  <Text className="text-white font-semibold ml-2">Choose Image</Text>
                </TouchableOpacity>
              </View>
            </View>
          ) : (
            <View className="bg-white rounded-xl p-4">
              <Image
                source={{ uri: selectedImage }}
                className="w-full h-64 rounded-lg mb-4"
                resizeMode="cover"
              />
              
              <View className="flex-row space-x-3">
                <TouchableOpacity
                  onPress={pickImage}
                  className="flex-1 bg-gray-100 rounded-xl py-3 items-center"
                >
                  <Text className="text-gray-700 font-medium">Change Image</Text>
                </TouchableOpacity>
                
                <TouchableOpacity
                  onPress={processDocument}
                  disabled={isProcessing}
                  className="flex-1 bg-primary-600 rounded-xl py-3 items-center"
                >
                  {isProcessing ? (
                    <ActivityIndicator color="white" size="small" />
                  ) : (
                    <Text className="text-white font-semibold">Process Document</Text>
                  )}
                </TouchableOpacity>
              </View>
            </View>
          )}
        </View>

        {/* Extracted Data */}
        {extractedData && (
          <View className="px-6 pb-6">
            <View className="bg-white rounded-xl p-4">
              <Text className="text-lg font-semibold text-gray-900 mb-4">Extracted Information</Text>
              
              <View className="space-y-3">
                {extractedData.productName && (
                  <View className="flex-row justify-between">
                    <Text className="text-sm text-gray-600">Product:</Text>
                    <Text className="text-sm font-medium text-gray-900">{extractedData.productName}</Text>
                  </View>
                )}
                
                {extractedData.brand && (
                  <View className="flex-row justify-between">
                    <Text className="text-sm text-gray-600">Brand:</Text>
                    <Text className="text-sm font-medium text-gray-900">{extractedData.brand}</Text>
                  </View>
                )}
                
                {extractedData.model && (
                  <View className="flex-row justify-between">
                    <Text className="text-sm text-gray-600">Model:</Text>
                    <Text className="text-sm font-medium text-gray-900">{extractedData.model}</Text>
                  </View>
                )}
                
                {extractedData.serialNumber && (
                  <View className="flex-row justify-between">
                    <Text className="text-sm text-gray-600">Serial:</Text>
                    <Text className="text-sm font-medium text-gray-900">{extractedData.serialNumber}</Text>
                  </View>
                )}
                
                {extractedData.purchaseDate && (
                  <View className="flex-row justify-between">
                    <Text className="text-sm text-gray-600">Purchase Date:</Text>
                    <Text className="text-sm font-medium text-gray-900">{formatDate(extractedData.purchaseDate)}</Text>
                  </View>
                )}
                
                {extractedData.price && (
                  <View className="flex-row justify-between">
                    <Text className="text-sm text-gray-600">Price:</Text>
                    <Text className="text-sm font-medium text-gray-900">{formatCurrency(extractedData.price)}</Text>
                  </View>
                )}
                
                {extractedData.store && (
                  <View className="flex-row justify-between">
                    <Text className="text-sm text-gray-600">Store:</Text>
                    <Text className="text-sm font-medium text-gray-900">{extractedData.store}</Text>
                  </View>
                )}
                
                {extractedData.warrantyPeriod && (
                  <View className="flex-row justify-between">
                    <Text className="text-sm text-gray-600">Warranty:</Text>
                    <Text className="text-sm font-medium text-gray-900">{extractedData.warrantyPeriod} months</Text>
                  </View>
                )}
              </View>

              <View className="mt-4 pt-4 border-t border-gray-200">
                <Text className="text-xs text-gray-500 mb-2">
                  Confidence: {Math.round(extractedData.confidence * 100)}%
                </Text>
                
                <TouchableOpacity
                  onPress={saveProduct}
                  className="bg-success rounded-xl py-3 items-center"
                >
                  <Text className="text-white font-semibold">Save Product & Warranty</Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        )}

        {/* Instructions */}
        <View className="px-6 pb-6">
          <View className="bg-blue-50 rounded-xl p-4">
            <Text className="text-sm font-medium text-blue-900 mb-2">Tips for better scanning:</Text>
            <Text className="text-xs text-blue-700">
              • Ensure good lighting and clear text{'\n'}
              • Hold the camera steady and parallel to the document{'\n'}
              • Make sure all text is visible and readable{'\n'}
              • Avoid shadows and reflections
            </Text>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

export default DocumentScannerScreen;

