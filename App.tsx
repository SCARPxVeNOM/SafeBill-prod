import React, { useEffect } from 'react';
import { StatusBar } from 'expo-status-bar';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { Provider as PaperProvider } from 'react-native-paper';
import { View, Text } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

// Import screens
import {
  HomeScreen,
  DigitalLockerScreen,
  AIAssistantScreen,
  RemindersScreen,
  MoreScreen,
  DocumentScannerScreen,
  ProductDetailScreen,
  WarrantyDetailScreen,
  AIChatScreen,
  SettingsScreen,
  ProfileScreen,
  ClaimProcessScreen,
  ConsumerRightsScreen,
} from './src/screens';

// Import services
import notificationService from './src/services/notificationService';
import storageService from './src/services/storageService';

// Import types
import { RootStackParamList, MainTabParamList } from './src/types';

// Import constants
import { COLORS } from './src/constants';

const Stack = createStackNavigator<RootStackParamList>();
const Tab = createBottomTabNavigator<MainTabParamList>();

// Main Tab Navigator
function MainTabNavigator() {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        tabBarIcon: ({ focused, color, size }) => {
          let iconName: keyof typeof Ionicons.glyphMap;

          if (route.name === 'Home') {
            iconName = focused ? 'home' : 'home-outline';
          } else if (route.name === 'DigitalLocker') {
            iconName = focused ? 'folder' : 'folder-outline';
          } else if (route.name === 'AIAssistant') {
            iconName = focused ? 'chatbubble' : 'chatbubble-outline';
          } else if (route.name === 'Reminders') {
            iconName = focused ? 'notifications' : 'notifications-outline';
          } else if (route.name === 'More') {
            iconName = focused ? 'menu' : 'menu-outline';
          } else {
            iconName = 'help-outline';
          }

          return <Ionicons name={iconName} size={size} color={color} />;
        },
        tabBarActiveTintColor: COLORS.primary[600],
        tabBarInactiveTintColor: COLORS.gray[500],
        tabBarStyle: {
          backgroundColor: COLORS.white,
          borderTopColor: COLORS.gray[200],
          paddingBottom: 8,
          paddingTop: 8,
          height: 60,
        },
        tabBarLabelStyle: {
          fontSize: 12,
          fontWeight: '500',
        },
        headerStyle: {
          backgroundColor: COLORS.primary[600],
        },
        headerTintColor: COLORS.white,
        headerTitleStyle: {
          fontWeight: 'bold',
          fontSize: 18,
        },
      })}
    >
      <Tab.Screen 
        name="Home" 
        component={HomeScreen}
        options={{ title: 'SafeBill' }}
      />
      <Tab.Screen 
        name="DigitalLocker" 
        component={DigitalLockerScreen}
        options={{ title: 'Digital Locker' }}
      />
      <Tab.Screen 
        name="AIAssistant" 
        component={AIAssistantScreen}
        options={{ title: 'AI Assistant' }}
      />
      <Tab.Screen 
        name="Reminders" 
        component={RemindersScreen}
        options={{ title: 'Reminders' }}
      />
      <Tab.Screen 
        name="More" 
        component={MoreScreen}
        options={{ title: 'More' }}
      />
    </Tab.Navigator>
  );
}

// Loading Screen Component
function LoadingScreen() {
  return (
    <View style={{ flex: 1, backgroundColor: '#ffffff', alignItems: 'center', justifyContent: 'center' }}>
      <Text style={{ fontSize: 24, fontWeight: 'bold', color: COLORS.primary[600], marginBottom: 16 }}>SafeBill</Text>
      <Text style={{ color: COLORS.gray[600] }}>Loading...</Text>
    </View>
  );
}

// Main App Component
export default function App() {
  const [isLoading, setIsLoading] = React.useState(true);

  useEffect(() => {
    initializeApp();
  }, []);

  const initializeApp = async () => {
    try {
      // Initialize notification service
      notificationService.setupNotificationListeners();
      
      // Check if user is logged in
      const user = await storageService.getUser();
      
      // Set up any initial data or configurations
      // This is where you'd check for onboarding, user preferences, etc.
      
      setIsLoading(false);
    } catch (error) {
      console.error('Failed to initialize app:', error);
      setIsLoading(false);
    }
  };

  if (isLoading) {
    return <LoadingScreen />;
  }

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <PaperProvider>
          <NavigationContainer>
            <StatusBar style="light" backgroundColor={COLORS.primary[600]} />
            <Stack.Navigator
              screenOptions={{
                headerStyle: {
                  backgroundColor: COLORS.primary[600],
                },
                headerTintColor: COLORS.white,
                headerTitleStyle: {
                  fontWeight: 'bold',
                  fontSize: 18,
                },
              }}
            >
              <Stack.Screen 
                name="Main" 
                component={MainTabNavigator}
                options={{ headerShown: false }}
              />
              <Stack.Screen 
                name="DocumentScanner" 
                component={DocumentScannerScreen}
                options={{ title: 'Scan Document' }}
              />
              <Stack.Screen 
                name="ProductDetail" 
                component={ProductDetailScreen}
                options={{ title: 'Product Details' }}
              />
              <Stack.Screen 
                name="WarrantyDetail" 
                component={WarrantyDetailScreen}
                options={{ title: 'Warranty Details' }}
              />
              <Stack.Screen 
                name="AIChat" 
                component={AIChatScreen}
                options={{ title: 'AI Chat' }}
              />
              <Stack.Screen 
                name="Settings" 
                component={SettingsScreen}
                options={{ title: 'Settings' }}
              />
              <Stack.Screen 
                name="Profile" 
                component={ProfileScreen}
                options={{ title: 'Profile' }}
              />
              <Stack.Screen 
                name="ClaimProcess" 
                component={ClaimProcessScreen}
                options={{ title: 'Claim Process' }}
              />
              <Stack.Screen 
                name="ConsumerRights" 
                component={ConsumerRightsScreen}
                options={{ title: 'Consumer Rights' }}
              />
            </Stack.Navigator>
          </NavigationContainer>
        </PaperProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}
