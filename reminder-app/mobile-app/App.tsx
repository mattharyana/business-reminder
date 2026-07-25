import React, { useEffect, useState } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import {
  StatusBar,
  useColorScheme,
  Alert,
  PermissionsAndroid,
  Platform,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import PushNotification from 'react-native-push-notification';
import Icon from 'react-native-vector-icons/MaterialIcons';

// Screens
import OnboardingScreen from './src/screens/OnboardingScreen';
import DashboardScreen from './src/screens/DashboardScreen';
import RemindersScreen from './src/screens/RemindersScreen';
import ContactsScreen from './src/screens/ContactsScreen';
import GroupsScreen from './src/screens/GroupsScreen';
import TemplatesScreen from './src/screens/TemplatesScreen';
import AnalyticsScreen from './src/screens/AnalyticsScreen';
import SettingsScreen from './src/screens/SettingsScreen';
import PricingScreen from './src/screens/PricingScreen';
import CreateReminderScreen from './src/screens/CreateReminderScreen';

// Services
import { ReminderStore } from './src/services/ReminderStore';
import { NotificationService } from './src/services/NotificationService';
import { User } from './src/types';

const Stack = createStackNavigator();
const Tab = createBottomTabNavigator();

function MainTabs({ user }: { user: User }) {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        tabBarIcon: ({ focused, color, size }) => {
          let iconName;

          switch (route.name) {
            case 'Dashboard':
              iconName = 'dashboard';
              break;
            case 'Reminders':
              iconName = 'alarm';
              break;
            case 'Contacts':
              iconName = 'contacts';
              break;
            case 'Groups':
              iconName = 'group';
              break;
            case 'Settings':
              iconName = 'settings';
              break;
            default:
              iconName = 'circle';
          }

          return <Icon name={iconName} size={size} color={color} />;
        },
        tabBarActiveTintColor: '#3B82F6',
        tabBarInactiveTintColor: 'gray',
        headerShown: false,
      })}
    >
      <Tab.Screen name="Dashboard" component={DashboardScreen} />
      <Tab.Screen name="Reminders" component={RemindersScreen} />
      <Tab.Screen name="Contacts" component={ContactsScreen} />
      {user.subscriptionTier !== 'free' && (
        <Tab.Screen name="Groups" component={GroupsScreen} />
      )}
      <Tab.Screen name="Settings" component={SettingsScreen} />
    </Tab.Navigator>
  );
}

export default function App() {
  const [isLoading, setIsLoading] = useState(true);
  const [user, setUser] = useState<User | null>(null);
  const isDarkMode = useColorScheme() === 'dark';

  useEffect(() => {
    initializeApp();
  }, []);

  const initializeApp = async () => {
    try {
      // Initialize notification service
      await NotificationService.initialize();

      // Request permissions
      await requestPermissions();

      // Load user data
      const userData = await ReminderStore.getCurrentUser();
      setUser(userData);

      // Initialize push notifications
      configurePushNotifications();

    } catch (error) {
      console.error('Failed to initialize app:', error);
      Alert.alert('Error', 'Failed to initialize the app. Please restart.');
    } finally {
      setIsLoading(false);
    }
  };

  const requestPermissions = async () => {
    if (Platform.OS === 'android') {
      try {
        const granted = await PermissionsAndroid.requestMultiple([
          PermissionsAndroid.PERMISSIONS.POST_NOTIFICATIONS,
          PermissionsAndroid.PERMISSIONS.READ_CONTACTS,
          PermissionsAndroid.PERMISSIONS.WRITE_CALENDAR,
          PermissionsAndroid.PERMISSIONS.READ_CALENDAR,
        ]);

        console.log('Permissions granted:', granted);
      } catch (error) {
        console.error('Permission request failed:', error);
      }
    }
  };

  const configurePushNotifications = () => {
    PushNotification.configure({
      onRegister: function (token) {
        console.log('TOKEN:', token);
        // Send token to backend
      },

      onNotification: function (notification) {
        console.log('NOTIFICATION:', notification);

        if (notification.userInteraction) {
          // User tapped notification
          // Navigate to relevant screen
        }
      },

      onAction: function (notification) {
        console.log('ACTION:', notification.action);
      },

      onRegistrationError: function (err) {
        console.error(err.message, err);
      },

      permissions: {
        alert: true,
        badge: true,
        sound: true,
      },

      popInitialNotification: true,
      requestPermissions: Platform.OS === 'ios',
    });
  };

  if (isLoading) {
    // Return loading screen
    return null;
  }

  return (
    <NavigationContainer>
      <StatusBar
        barStyle={isDarkMode ? 'light-content' : 'dark-content'}
        backgroundColor={isDarkMode ? '#000000' : '#FFFFFF'}
      />
      <Stack.Navigator
        screenOptions={{
          headerShown: false,
        }}
      >
        {user ? (
          <>
            <Stack.Screen name="Main">
              {() => <MainTabs user={user} />}
            </Stack.Screen>
            <Stack.Screen
              name="CreateReminder"
              component={CreateReminderScreen}
              options={{
                headerShown: true,
                title: 'Create Reminder',
                headerBackTitleVisible: false,
              }}
            />
            <Stack.Screen
              name="Templates"
              component={TemplatesScreen}
              options={{
                headerShown: true,
                title: 'Templates',
                headerBackTitleVisible: false,
              }}
            />
            <Stack.Screen
              name="Analytics"
              component={AnalyticsScreen}
              options={{
                headerShown: true,
                title: 'Analytics',
                headerBackTitleVisible: false,
              }}
            />
            <Stack.Screen
              name="Pricing"
              component={PricingScreen}
              options={{
                headerShown: true,
                title: 'Upgrade Plan',
                headerBackTitleVisible: false,
              }}
            />
          </>
        ) : (
          <Stack.Screen name="Onboarding" component={OnboardingScreen} />
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
}
