import * as Notifications from 'expo-notifications';
import * as Device from 'expo-device';
import { Platform } from 'react-native';
import Constants from 'expo-constants';

export class NotificationService {
  static async initialize(): Promise<string | null> {
    let token = null;

    if (Device.isDevice) {
      const { status: existingStatus } = await Notifications.getPermissionsAsync();
      let finalStatus = existingStatus;

      if (existingStatus !== 'granted') {
        const { status } = await Notifications.requestPermissionsAsync();
        finalStatus = status;
      }

      if (finalStatus !== 'granted') {
        console.warn('Failed to get push token for push notification!');
        return null;
      }

      token = (await Notifications.getExpoPushTokenAsync({
        projectId: Constants.expoConfig?.extra?.eas?.projectId,
      })).data;
    } else {
      console.warn('Must use physical device for Push Notifications');
    }

    if (Platform.OS === 'android') {
      await Notifications.setNotificationChannelAsync('default', {
        name: 'default',
        importance: Notifications.AndroidImportance.MAX,
        vibrationPattern: [0, 250, 250, 250],
        lightColor: '#FF231F7C',
      });

      // Create specific channels for different types of reminders
      await Notifications.setNotificationChannelAsync('payment', {
        name: 'Payment Reminders',
        importance: Notifications.AndroidImportance.HIGH,
        vibrationPattern: [0, 250, 250, 250],
        lightColor: '#FFD700',
        sound: 'default',
      });

      await Notifications.setNotificationChannelAsync('medical', {
        name: 'Medical Reminders',
        importance: Notifications.AndroidImportance.MAX,
        vibrationPattern: [0, 500, 250, 500],
        lightColor: '#FF6B6B',
        sound: 'default',
      });

      await Notifications.setNotificationChannelAsync('family', {
        name: 'Family Reminders',
        importance: Notifications.AndroidImportance.DEFAULT,
        vibrationPattern: [0, 250, 250, 250],
        lightColor: '#4ECDC4',
        sound: 'default',
      });
    }

    return token;
  }

  static async scheduleNotification(
    title: string,
    body: string,
    scheduledFor: Date,
    data?: any,
    channelId?: string
  ): Promise<string> {
    const notificationId = await Notifications.scheduleNotificationAsync({
      content: {
        title,
        body,
        data,
        sound: 'default',
        ...(Platform.OS === 'android' && channelId && { channelId }),
      },
      trigger: {
        date: scheduledFor,
      },
    });

    return notificationId;
  }

  static async scheduleRecurringNotification(
    title: string,
    body: string,
    frequency: 'daily' | 'weekly' | 'monthly',
    hour: number,
    minute: number,
    data?: any,
    channelId?: string
  ): Promise<string> {
    let trigger: any = {};

    switch (frequency) {
      case 'daily':
        trigger = {
          hour,
          minute,
          repeats: true,
        };
        break;
      case 'weekly':
        trigger = {
          weekday: 1, // Monday
          hour,
          minute,
          repeats: true,
        };
        break;
      case 'monthly':
        trigger = {
          day: 1, // First day of month
          hour,
          minute,
          repeats: true,
        };
        break;
    }

    const notificationId = await Notifications.scheduleNotificationAsync({
      content: {
        title,
        body,
        data,
        sound: 'default',
        ...(Platform.OS === 'android' && channelId && { channelId }),
      },
      trigger,
    });

    return notificationId;
  }

  static async cancelNotification(notificationId: string): Promise<void> {
    await Notifications.cancelScheduledNotificationAsync(notificationId);
  }

  static async cancelAllNotifications(): Promise<void> {
    await Notifications.cancelAllScheduledNotificationsAsync();
  }

  static async getAllScheduledNotifications(): Promise<Notifications.NotificationRequest[]> {
    return await Notifications.getAllScheduledNotificationsAsync();
  }

  static async presentLocalNotification(
    title: string,
    body: string,
    data?: any,
    channelId?: string
  ): Promise<string> {
    const notificationId = await Notifications.presentNotificationAsync({
      title,
      body,
      data,
      sound: 'default',
      ...(Platform.OS === 'android' && channelId && { channelId }),
    });

    return notificationId;
  }

  static async registerForPushNotifications(
    userId: string,
    pushToken: string
  ): Promise<void> {
    try {
      // In a real app, you would send this to your backend
      console.log('Registering push token for user:', userId, pushToken);

      // Example API call:
      // await fetch('/api/users/push-token', {
      //   method: 'POST',
      //   headers: { 'Content-Type': 'application/json' },
      //   body: JSON.stringify({ userId, pushToken }),
      // });
    } catch (error) {
      console.error('Error registering push token:', error);
    }
  }

  static async sendPushNotification(
    pushToken: string,
    title: string,
    body: string,
    data?: any
  ): Promise<void> {
    const message = {
      to: pushToken,
      sound: 'default',
      title,
      body,
      data,
    };

    try {
      const response = await fetch('https://exp.host/--/api/v2/push/send', {
        method: 'POST',
        headers: {
          Accept: 'application/json',
          'Accept-encoding': 'gzip, deflate',
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(message),
      });

      const result = await response.json();
      console.log('Push notification sent:', result);
    } catch (error) {
      console.error('Error sending push notification:', error);
    }
  }

  static async handleNotificationResponse(
    response: Notifications.NotificationResponse
  ): Promise<void> {
    const { notification } = response;
    const { data } = notification.request.content;

    console.log('Notification tapped:', data);

    // Handle different types of notifications
    if (data?.type === 'reminder') {
      // Navigate to reminder details
      console.log('Navigate to reminder:', data.reminderId);
    } else if (data?.type === 'payment') {
      // Navigate to payment details
      console.log('Navigate to payment:', data.paymentId);
    }
  }

  static getChannelId(reminderType: string): string {
    switch (reminderType) {
      case 'payment':
        return 'payment';
      case 'medical':
        return 'medical';
      case 'family':
        return 'family';
      default:
        return 'default';
    }
  }

  static async testNotification(): Promise<void> {
    await this.presentLocalNotification(
      'Test Notification',
      'This is a test notification from RemindMe!',
      { type: 'test' }
    );
  }

  static async setupBadgeCount(count: number): Promise<void> {
    if (Platform.OS === 'ios') {
      await Notifications.setBadgeCountAsync(count);
    }
  }
}
