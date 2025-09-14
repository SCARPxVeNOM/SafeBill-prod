// AI Chat Screen for SafeBill application

import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation, useRoute } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { RouteProp } from '@react-navigation/native';

import { RootStackParamList } from '../types';
import { COLORS, SIZES, SPACING } from '../constants';
import { AIChatMessage, AIResponse } from '../types';
import aiService from '../services/aiService';
import storageService from '../services/storageService';

type AIChatNavigationProp = StackNavigationProp<RootStackParamList, 'AIChat'>;
type AIChatRouteProp = RouteProp<RootStackParamList, 'AIChat'>;

const AIChatScreen: React.FC = () => {
  const navigation = useNavigation<AIChatNavigationProp>();
  const route = useRoute<AIChatRouteProp>();
  const { context } = route.params || {};

  const [messages, setMessages] = useState<AIChatMessage[]>([]);
  const [inputText, setInputText] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isTyping, setIsTyping] = useState(false);

  useEffect(() => {
    loadChatHistory();
    if (context) {
      // Add context message if provided
      addContextMessage();
    }
  }, [context]);

  const loadChatHistory = async () => {
    try {
      const chatHistory = await storageService.getChatHistory();
      setMessages(chatHistory);
    } catch (error) {
      console.error('Failed to load chat history:', error);
    }
  };

  const addContextMessage = () => {
    if (!context) return;

    let contextMessage = '';
    if (context.productId) {
      contextMessage += 'I have a question about a specific product. ';
    }
    if (context.warrantyId) {
      contextMessage += 'I have a question about a specific warranty. ';
    }

    if (contextMessage) {
      const systemMessage: AIChatMessage = {
        id: `context_${Date.now()}`,
        role: 'assistant',
        content: `I understand you have a question about ${context.productId ? 'a product' : 'a warranty'}. How can I help you?`,
        timestamp: new Date(),
        context,
      };
      setMessages(prev => [...prev, systemMessage]);
    }
  };

  const sendMessage = async () => {
    if (!inputText.trim() || isLoading) return;

    const userMessage: AIChatMessage = {
      id: `msg_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      role: 'user',
      content: inputText.trim(),
      timestamp: new Date(),
      context,
    };

    setMessages(prev => [...prev, userMessage]);
    setInputText('');
    setIsLoading(true);
    setIsTyping(true);

    try {
      const response = await aiService.chatWithAI(userMessage.content, context);
      
      const aiMessage: AIChatMessage = {
        id: `msg_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
        role: 'assistant',
        content: response.message,
        timestamp: new Date(),
        context,
      };

      setMessages(prev => [...prev, aiMessage]);
      
      // Save to chat history
      await storageService.addChatMessage(userMessage);
      await storageService.addChatMessage(aiMessage);

    } catch (error) {
      console.error('Failed to send message:', error);
      Alert.alert('Error', 'Failed to send message. Please try again.');
    } finally {
      setIsLoading(false);
      setIsTyping(false);
    }
  };

  const clearChat = () => {
    Alert.alert(
      'Clear Chat',
      'Are you sure you want to clear the chat history?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Clear',
          style: 'destructive',
          onPress: async () => {
            setMessages([]);
            await storageService.clearChatHistory();
          },
        },
      ]
    );
  };

  const quickActions = [
    {
      title: 'Warranty Status',
      icon: 'shield-checkmark-outline',
      query: 'What is the status of my warranty?',
    },
    {
      title: 'Claim Process',
      icon: 'document-text-outline',
      query: 'How do I make a warranty claim?',
    },
    {
      title: 'Service Centers',
      icon: 'location-outline',
      query: 'Where can I find service centers?',
    },
    {
      title: 'Consumer Rights',
      icon: 'shield-outline',
      query: 'What are my consumer rights?',
    },
  ];

  const MessageBubble = ({ message }: { message: AIChatMessage }) => {
    const isUser = message.role === 'user';
    
    return (
      <View className={`mb-4 ${isUser ? 'items-end' : 'items-start'}`}>
        <View
          className={`max-w-[80%] rounded-2xl px-4 py-3 ${
            isUser
              ? 'bg-primary-600 rounded-br-md'
              : 'bg-white border border-gray-200 rounded-bl-md'
          }`}
        >
          <Text className={`text-sm ${isUser ? 'text-white' : 'text-gray-900'}`}>
            {message.content}
          </Text>
        </View>
        <Text className="text-xs text-gray-500 mt-1">
          {message.timestamp.toLocaleTimeString()}
        </Text>
      </View>
    );
  };

  const QuickActionButton = ({ action }: { action: typeof quickActions[0] }) => (
    <TouchableOpacity
      onPress={() => setInputText(action.query)}
      className="bg-white rounded-xl p-4 flex-row items-center shadow-sm border border-gray-100"
    >
      <View className="w-10 h-10 bg-primary-100 rounded-full items-center justify-center mr-3">
        <Ionicons name={action.icon as any} size={20} color={COLORS.primary[600]} />
      </View>
      <Text className="text-sm font-medium text-gray-900 flex-1">{action.title}</Text>
      <Ionicons name="chevron-forward" size={16} color={COLORS.gray[400]} />
    </TouchableOpacity>
  );

  return (
    <SafeAreaView className="flex-1 bg-gray-50">
      {/* Header */}
      <View className="bg-white px-6 py-4 border-b border-gray-200">
        <View className="flex-row items-center justify-between">
          <View>
            <Text className="text-lg font-semibold text-gray-900">AI Assistant</Text>
            <Text className="text-sm text-gray-600">
              {context ? 'Contextual help' : 'Ask me anything about warranties'}
            </Text>
          </View>
          <TouchableOpacity onPress={clearChat}>
            <Ionicons name="trash-outline" size={20} color={COLORS.gray[400]} />
          </TouchableOpacity>
        </View>
      </View>

      {/* Chat Messages */}
      <ScrollView
        className="flex-1 px-6 py-4"
        showsVerticalScrollIndicator={false}
      >
        {messages.length === 0 ? (
          <View className="flex-1 items-center justify-center py-12">
            <View className="w-20 h-20 bg-primary-100 rounded-full items-center justify-center mb-4">
              <Ionicons name="chatbubble-ellipses" size={40} color={COLORS.primary[600]} />
            </View>
            <Text className="text-lg font-semibold text-gray-900 mb-2">AI Assistant</Text>
            <Text className="text-gray-600 text-center mb-6">
              I'm here to help you with warranty questions, consumer rights, and product information.
            </Text>
            
            <Text className="text-sm font-medium text-gray-700 mb-4">Quick Actions:</Text>
            <View className="space-y-3 w-full">
              {quickActions.map((action, index) => (
                <QuickActionButton key={index} action={action} />
              ))}
            </View>
          </View>
        ) : (
          <>
            {messages.map((message) => (
              <MessageBubble key={message.id} message={message} />
            ))}
            {isTyping && (
              <View className="mb-4 items-start">
                <View className="bg-white border border-gray-200 rounded-2xl rounded-bl-md px-4 py-3">
                  <View className="flex-row items-center">
                    <ActivityIndicator size="small" color={COLORS.primary[600]} />
                    <Text className="text-sm text-gray-600 ml-2">AI is typing...</Text>
                  </View>
                </View>
              </View>
            )}
          </>
        )}
      </ScrollView>

      {/* Input Area */}
      <View className="bg-white px-6 py-4 border-t border-gray-200">
        <View className="flex-row items-end space-x-3">
          <View className="flex-1 bg-gray-100 rounded-xl px-4 py-3">
            <TextInput
              value={inputText}
              onChangeText={setInputText}
              placeholder="Ask about warranties, consumer rights..."
              className="text-gray-900 max-h-20"
              placeholderTextColor={COLORS.gray[400]}
              multiline
              editable={!isLoading}
            />
          </View>
          <TouchableOpacity
            onPress={sendMessage}
            disabled={!inputText.trim() || isLoading}
            className={`w-12 h-12 rounded-xl items-center justify-center ${
              inputText.trim() && !isLoading
                ? 'bg-primary-600'
                : 'bg-gray-300'
            }`}
          >
            {isLoading ? (
              <ActivityIndicator color="white" size="small" />
            ) : (
              <Ionicons name="send" size={20} color="white" />
            )}
          </TouchableOpacity>
        </View>
      </View>
    </SafeAreaView>
  );
};

export default AIChatScreen;

