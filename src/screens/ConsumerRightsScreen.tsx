// Consumer Rights Screen for SafeBill application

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
import { useNavigation } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';

import { RootStackParamList } from '../types';
import { COLORS, SIZES, SPACING, CONSUMER_RIGHTS_CATEGORIES } from '../constants';
import { ConsumerRights } from '../types';

type ConsumerRightsNavigationProp = StackNavigationProp<RootStackParamList, 'ConsumerRights'>;

const ConsumerRightsScreen: React.FC = () => {
  const navigation = useNavigation<ConsumerRightsNavigationProp>();
  const [selectedCategory, setSelectedCategory] = useState<string>('General Consumer Rights');
  const [isLoading, setIsLoading] = useState(false);

  // Mock data - in a real app, this would come from an API
  const consumerRightsData: ConsumerRights[] = [
    {
      id: '1',
      title: 'Right to Safety',
      description: 'Consumers have the right to be protected against goods and services that are hazardous to life and property.',
      category: 'general',
      applicableProducts: ['All products'],
      legalBasis: 'Consumer Protection Act, 2019',
      timeLimit: 'No time limit',
      process: [
        'Report the safety issue to the manufacturer',
        'Contact consumer helpline (1800-11-4000)',
        'File complaint with consumer forum',
        'Seek compensation for damages'
      ],
      contactInfo: {
        phone: '1800-11-4000',
        email: 'helpline@consumeraffairs.nic.in',
        website: 'https://consumerhelpline.gov.in'
      },
      relatedLaws: ['Consumer Protection Act, 2019', 'Bureau of Indian Standards Act, 2016']
    },
    {
      id: '2',
      title: 'Right to Information',
      description: 'Consumers have the right to be informed about the quality, quantity, potency, purity, standard and price of goods or services.',
      category: 'warranty',
      applicableProducts: ['All products'],
      legalBasis: 'Consumer Protection Act, 2019',
      timeLimit: 'No time limit',
      process: [
        'Request detailed information from seller',
        'Check product labels and packaging',
        'Ask for warranty terms in writing',
        'File complaint if information is withheld'
      ],
      contactInfo: {
        phone: '1800-11-4000',
        email: 'helpline@consumeraffairs.nic.in'
      },
      relatedLaws: ['Consumer Protection Act, 2019', 'Legal Metrology Act, 2009']
    },
    {
      id: '3',
      title: 'Right to Choose',
      description: 'Consumers have the right to be assured access to a variety of goods and services at competitive prices.',
      category: 'general',
      applicableProducts: ['All products'],
      legalBasis: 'Consumer Protection Act, 2019',
      timeLimit: 'No time limit',
      process: [
        'Compare products and prices',
        'Check for anti-competitive practices',
        'Report monopolistic behavior',
        'File complaint with competition commission'
      ],
      contactInfo: {
        phone: '1800-11-4000',
        website: 'https://www.cci.gov.in'
      },
      relatedLaws: ['Consumer Protection Act, 2019', 'Competition Act, 2002']
    },
    {
      id: '4',
      title: 'Right to Redressal',
      description: 'Consumers have the right to seek redressal against unfair trade practices or restrictive trade practices.',
      category: 'warranty',
      applicableProducts: ['All products'],
      legalBasis: 'Consumer Protection Act, 2019',
      timeLimit: '2 years from cause of action',
      process: [
        'Send legal notice to seller/manufacturer',
        'File complaint in consumer forum',
        'Attend hearings and present case',
        'Seek compensation and relief'
      ],
      contactInfo: {
        phone: '1800-11-4000',
        email: 'helpline@consumeraffairs.nic.in'
      },
      relatedLaws: ['Consumer Protection Act, 2019', 'Consumer Protection (E-commerce) Rules, 2020']
    },
    {
      id: '5',
      title: 'Warranty Rights',
      description: 'Consumers have specific rights regarding product warranties and guarantees under Indian law.',
      category: 'warranty',
      applicableProducts: ['Electronics', 'Appliances', 'Vehicles'],
      legalBasis: 'Consumer Protection Act, 2019',
      timeLimit: 'As per warranty terms',
      process: [
        'Understand warranty terms and conditions',
        'Keep all warranty documents safe',
        'Contact manufacturer for warranty claims',
        'Escalate to consumer forum if denied'
      ],
      contactInfo: {
        phone: '1800-11-4000',
        email: 'helpline@consumeraffairs.nic.in'
      },
      relatedLaws: ['Consumer Protection Act, 2019', 'Sale of Goods Act, 1930']
    }
  ];

  const filteredRights = consumerRightsData.filter(right => 
    selectedCategory === 'General Consumer Rights' || right.category === selectedCategory.toLowerCase()
  );

  const CategoryButton = ({ category }: { category: string }) => (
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

  const RightCard = ({ right }: { right: ConsumerRights }) => (
    <View className="bg-white rounded-xl p-4 mb-4 shadow-sm border border-gray-100">
      <Text className="text-lg font-semibold text-gray-900 mb-2">{right.title}</Text>
      <Text className="text-sm text-gray-600 mb-3">{right.description}</Text>
      
      <View className="space-y-2 mb-3">
        <View className="flex-row">
          <Text className="text-xs font-medium text-gray-500 w-20">Legal Basis:</Text>
          <Text className="text-xs text-gray-700 flex-1">{right.legalBasis}</Text>
        </View>
        <View className="flex-row">
          <Text className="text-xs font-medium text-gray-500 w-20">Time Limit:</Text>
          <Text className="text-xs text-gray-700 flex-1">{right.timeLimit}</Text>
        </View>
        <View className="flex-row">
          <Text className="text-xs font-medium text-gray-500 w-20">Products:</Text>
          <Text className="text-xs text-gray-700 flex-1">{right.applicableProducts.join(', ')}</Text>
        </View>
      </View>

      <Text className="text-sm font-medium text-gray-700 mb-2">Process:</Text>
      {right.process.map((step, index) => (
        <View key={index} className="flex-row items-start mb-1">
          <Text className="text-xs text-primary-600 mr-2">{index + 1}.</Text>
          <Text className="text-xs text-gray-600 flex-1">{step}</Text>
        </View>
      ))}

      <View className="mt-3 pt-3 border-t border-gray-200">
        <Text className="text-sm font-medium text-gray-700 mb-2">Contact Information:</Text>
        <View className="space-y-1">
          {right.contactInfo.phone && (
            <View className="flex-row items-center">
              <Ionicons name="call" size={14} color={COLORS.primary[600]} />
              <Text className="text-xs text-gray-600 ml-2">{right.contactInfo.phone}</Text>
            </View>
          )}
          {right.contactInfo.email && (
            <View className="flex-row items-center">
              <Ionicons name="mail" size={14} color={COLORS.primary[600]} />
              <Text className="text-xs text-gray-600 ml-2">{right.contactInfo.email}</Text>
            </View>
          )}
          {right.contactInfo.website && (
            <View className="flex-row items-center">
              <Ionicons name="globe" size={14} color={COLORS.primary[600]} />
              <Text className="text-xs text-gray-600 ml-2">{right.contactInfo.website}</Text>
            </View>
          )}
        </View>
      </View>
    </View>
  );

  return (
    <SafeAreaView className="flex-1 bg-gray-50">
      {/* Header */}
      <View className="bg-white px-6 py-4 border-b border-gray-200">
        <Text className="text-lg font-semibold text-gray-900">Consumer Rights</Text>
        <Text className="text-sm text-gray-600">Know your rights as an Indian consumer</Text>
      </View>

      <ScrollView className="flex-1">
        {/* Categories */}
        <View className="px-6 py-4">
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            {CONSUMER_RIGHTS_CATEGORIES.map((category) => (
              <CategoryButton key={category} category={category} />
            ))}
          </ScrollView>
        </View>

        {/* Rights List */}
        <View className="px-6 pb-6">
          <Text className="text-lg font-semibold text-gray-900 mb-4">
            {filteredRights.length} Right{filteredRights.length !== 1 ? 's' : ''} Found
          </Text>

          {filteredRights.length > 0 ? (
            filteredRights.map((right) => (
              <RightCard key={right.id} right={right} />
            ))
          ) : (
            <View className="bg-white rounded-xl p-8 items-center">
              <Ionicons name="shield-outline" size={48} color={COLORS.gray[400]} />
              <Text className="text-lg font-semibold text-gray-700 mt-4 mb-2">
                No rights found
              </Text>
              <Text className="text-gray-500 text-center">
                No consumer rights found for the selected category.
              </Text>
            </View>
          )}
        </View>

        {/* Quick Actions */}
        <View className="px-6 pb-6">
          <Text className="text-lg font-semibold text-gray-900 mb-4">Quick Actions</Text>
          
          <TouchableOpacity
            onPress={() => {
              Alert.alert('Consumer Helpline', 'Call 1800-11-4000 for immediate assistance');
            }}
            className="bg-primary-600 rounded-xl p-4 mb-3 flex-row items-center"
          >
            <Ionicons name="call" size={20} color="white" />
            <Text className="text-white font-semibold ml-3">Call Consumer Helpline</Text>
          </TouchableOpacity>

          <TouchableOpacity
            onPress={() => {
              Alert.alert('File Complaint', 'Online complaint filing will be implemented soon!');
            }}
            className="bg-success rounded-xl p-4 mb-3 flex-row items-center"
          >
            <Ionicons name="document-text" size={20} color="white" />
            <Text className="text-white font-semibold ml-3">File Online Complaint</Text>
          </TouchableOpacity>

          <TouchableOpacity
            onPress={() => {
              Alert.alert('Legal Aid', 'Legal aid services will be implemented soon!');
            }}
            className="bg-warning rounded-xl p-4 flex-row items-center"
          >
            <Ionicons name="scale" size={20} color="white" />
            <Text className="text-white font-semibold ml-3">Get Legal Aid</Text>
          </TouchableOpacity>
        </View>

        {/* Bottom Spacing */}
        <View className="h-6" />
      </ScrollView>
    </SafeAreaView>
  );
};

export default ConsumerRightsScreen;

