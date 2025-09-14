// Profile Screen for SafeBill application

import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Alert,
  TextInput,
  Image,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';

import { RootStackParamList } from '../types';
import { COLORS, SIZES, SPACING } from '../constants';
import { User } from '../types';
import storageService from '../services/storageService';

type ProfileNavigationProp = StackNavigationProp<RootStackParamList, 'Profile'>;

const ProfileScreen: React.FC = () => {
  const navigation = useNavigation<ProfileNavigationProp>();
  const [user, setUser] = useState<User | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
  });

  useEffect(() => {
    loadUserData();
  }, []);

  const loadUserData = async () => {
    try {
      setIsLoading(true);
      const userData = await storageService.getUser();
      setUser(userData);
      if (userData) {
        setFormData({
          name: userData.name,
          email: userData.email,
          phone: userData.phone,
        });
      }
    } catch (error) {
      console.error('Failed to load user data:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSave = async () => {
    if (!user) return;

    try {
      const updatedUser = {
        ...user,
        ...formData,
        lastActive: new Date(),
      };

      await storageService.updateUser(updatedUser);
      setUser(updatedUser);
      setIsEditing(false);
      Alert.alert('Success', 'Profile updated successfully!');
    } catch (error) {
      console.error('Failed to update profile:', error);
      Alert.alert('Error', 'Failed to update profile. Please try again.');
    }
  };

  const handleCancel = () => {
    if (user) {
      setFormData({
        name: user.name,
        email: user.email,
        phone: user.phone,
      });
    }
    setIsEditing(false);
  };

  const deleteAccount = () => {
    Alert.alert(
      'Delete Account',
      'Are you sure you want to delete your account? This will permanently delete all your data and cannot be undone.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete Account',
          style: 'destructive',
          onPress: async () => {
            try {
              await storageService.clearAllData();
              Alert.alert('Success', 'Account deleted successfully.');
              // Navigate to login screen or reset app state
            } catch (error) {
              console.error('Failed to delete account:', error);
              Alert.alert('Error', 'Failed to delete account. Please try again.');
            }
          },
        },
      ]
    );
  };

  const InputField = ({ 
    label, 
    value, 
    onChangeText, 
    placeholder, 
    keyboardType = 'default',
    editable = true 
  }: {
    label: string;
    value: string;
    onChangeText: (text: string) => void;
    placeholder: string;
    keyboardType?: 'default' | 'email-address' | 'phone-pad';
    editable?: boolean;
  }) => (
    <View className="mb-4">
      <Text className="text-sm font-medium text-gray-700 mb-2">{label}</Text>
      <TextInput
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        className={`bg-gray-100 rounded-xl px-4 py-3 text-gray-900 ${
          !editable ? 'opacity-50' : ''
        }`}
        placeholderTextColor={COLORS.gray[400]}
        keyboardType={keyboardType}
        editable={editable}
      />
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
        {/* Profile Header */}
        <View className="bg-white px-6 py-6 mb-6">
          <View className="items-center">
            <View className="w-24 h-24 bg-primary-100 rounded-full items-center justify-center mb-4">
              {user?.profileImage ? (
                <Image
                  source={{ uri: user.profileImage }}
                  className="w-24 h-24 rounded-full"
                  resizeMode="cover"
                />
              ) : (
                <Ionicons name="person" size={48} color={COLORS.primary[600]} />
              )}
            </View>
            
            <Text className="text-2xl font-bold text-gray-900 mb-1">
              {user?.name || 'Guest User'}
            </Text>
            <Text className="text-gray-600 mb-4">
              {user?.email || 'guest@example.com'}
            </Text>

            <TouchableOpacity
              onPress={() => {
                // Navigate to image picker
                Alert.alert('Profile Picture', 'Profile picture selection will be implemented soon!');
              }}
              className="bg-primary-600 rounded-xl px-4 py-2"
            >
              <Text className="text-white font-medium">Change Photo</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Profile Form */}
        <View className="px-6 mb-6">
          <View className="flex-row items-center justify-between mb-4">
            <Text className="text-lg font-semibold text-gray-900">Personal Information</Text>
            {!isEditing ? (
              <TouchableOpacity
                onPress={() => setIsEditing(true)}
                className="bg-primary-600 rounded-xl px-4 py-2"
              >
                <Text className="text-white font-medium">Edit</Text>
              </TouchableOpacity>
            ) : (
              <View className="flex-row space-x-2">
                <TouchableOpacity
                  onPress={handleCancel}
                  className="bg-gray-100 rounded-xl px-4 py-2"
                >
                  <Text className="text-gray-700 font-medium">Cancel</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  onPress={handleSave}
                  className="bg-success rounded-xl px-4 py-2"
                >
                  <Text className="text-white font-medium">Save</Text>
                </TouchableOpacity>
              </View>
            )}
          </View>

          <View className="bg-white rounded-xl p-4 shadow-sm border border-gray-100">
            <InputField
              label="Full Name"
              value={formData.name}
              onChangeText={(text) => setFormData(prev => ({ ...prev, name: text }))}
              placeholder="Enter your full name"
              editable={isEditing}
            />

            <InputField
              label="Email Address"
              value={formData.email}
              onChangeText={(text) => setFormData(prev => ({ ...prev, email: text }))}
              placeholder="Enter your email"
              keyboardType="email-address"
              editable={isEditing}
            />

            <InputField
              label="Phone Number"
              value={formData.phone}
              onChangeText={(text) => setFormData(prev => ({ ...prev, phone: text }))}
              placeholder="Enter your phone number"
              keyboardType="phone-pad"
              editable={isEditing}
            />
          </View>
        </View>

        {/* Account Statistics */}
        <View className="px-6 mb-6">
          <Text className="text-lg font-semibold text-gray-900 mb-4">Account Statistics</Text>
          
          <View className="bg-white rounded-xl p-4 shadow-sm border border-gray-100">
            <View className="flex-row justify-between">
              <View className="items-center">
                <Text className="text-2xl font-bold text-primary-600">0</Text>
                <Text className="text-sm text-gray-600">Products</Text>
              </View>
              <View className="items-center">
                <Text className="text-2xl font-bold text-success">0</Text>
                <Text className="text-sm text-gray-600">Warranties</Text>
              </View>
              <View className="items-center">
                <Text className="text-2xl font-bold text-warning">0</Text>
                <Text className="text-sm text-gray-600">Documents</Text>
              </View>
            </View>
          </View>
        </View>

        {/* Account Actions */}
        <View className="px-6 mb-6">
          <Text className="text-lg font-semibold text-gray-900 mb-4">Account Actions</Text>
          
          <TouchableOpacity
            onPress={() => {
              Alert.alert('Export Data', 'Data export will be implemented soon!');
            }}
            className="bg-white rounded-xl p-4 mb-3 shadow-sm border border-gray-100 flex-row items-center"
          >
            <View className="w-10 h-10 bg-blue-100 rounded-full items-center justify-center mr-4">
              <Ionicons name="download" size={20} color={COLORS.primary[600]} />
            </View>
            <View className="flex-1">
              <Text className="text-base font-semibold text-gray-900">Export Data</Text>
              <Text className="text-sm text-gray-600">Download your data as a backup</Text>
            </View>
            <Ionicons name="chevron-forward" size={20} color={COLORS.gray[400]} />
          </TouchableOpacity>

          <TouchableOpacity
            onPress={() => {
              Alert.alert('Change Password', 'Password change will be implemented soon!');
            }}
            className="bg-white rounded-xl p-4 mb-3 shadow-sm border border-gray-100 flex-row items-center"
          >
            <View className="w-10 h-10 bg-yellow-100 rounded-full items-center justify-center mr-4">
              <Ionicons name="lock-closed" size={20} color={COLORS.warning} />
            </View>
            <View className="flex-1">
              <Text className="text-base font-semibold text-gray-900">Change Password</Text>
              <Text className="text-sm text-gray-600">Update your account password</Text>
            </View>
            <Ionicons name="chevron-forward" size={20} color={COLORS.gray[400]} />
          </TouchableOpacity>

          <TouchableOpacity
            onPress={deleteAccount}
            className="bg-red-50 rounded-xl p-4 border border-red-200 flex-row items-center"
          >
            <View className="w-10 h-10 bg-red-100 rounded-full items-center justify-center mr-4">
              <Ionicons name="trash" size={20} color={COLORS.error} />
            </View>
            <View className="flex-1">
              <Text className="text-base font-semibold text-red-600">Delete Account</Text>
              <Text className="text-sm text-red-500">Permanently delete your account</Text>
            </View>
            <Ionicons name="chevron-forward" size={20} color={COLORS.error} />
          </TouchableOpacity>
        </View>

        {/* Bottom Spacing */}
        <View className="h-6" />
      </ScrollView>
    </SafeAreaView>
  );
};

export default ProfileScreen;

