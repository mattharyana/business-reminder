export interface User {
  id: string;
  name: string;
  email: string;
  businessName?: string;
  phone?: string;
  createdAt: Date;
  subscriptionTier: 'free' | 'pro' | 'business';
  subscriptionStatus: 'active' | 'cancelled' | 'past_due' | 'trialing';
  subscriptionId?: string;
  trialEndDate?: Date;
  notificationCredits: number;
}

export interface Contact {
  id: string;
  userId: string;
  name: string;
  email?: string;
  phone?: string;
  whatsapp?: string;
  notes?: string;
  tags: string[];
  groupIds: string[];
  createdAt: Date;
  updatedAt: Date;
  lastContacted?: Date;
}

export interface ContactGroup {
  id: string;
  userId: string;
  name: string;
  description?: string;
  contactIds: string[];
  color: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface Reminder {
  id: string;
  userId: string;
  title: string;
  message: string;
  recipientType: 'single' | 'multiple' | 'group';
  recipients: string[]; // Contact IDs or Group IDs
  scheduledFor: Date;
  isRecurring: boolean;
  recurringPattern?: RecurringPattern;
  status: 'scheduled' | 'sent' | 'failed' | 'cancelled' | 'draft';
  priority: 'low' | 'medium' | 'high';
  reminderType: 'payment' | 'medical' | 'appointment' | 'general' | 'family';
  notificationChannels: NotificationChannel[];
  templateId?: string;
  createdAt: Date;
  updatedAt: Date;
  lastSent?: Date;
  analytics?: ReminderAnalytics;
}

export interface NotificationChannel {
  type: 'email' | 'sms' | 'whatsapp' | 'voice' | 'push';
  enabled: boolean;
  settings?: {
    voiceLanguage?: string;
    voiceGender?: 'male' | 'female';
    customMessage?: string;
  };
}

export interface RecurringPattern {
  frequency: 'daily' | 'weekly' | 'monthly' | 'yearly';
  interval: number;
  daysOfWeek?: number[];
  dayOfMonth?: number;
  endDate?: Date;
  maxOccurrences?: number;
  timeZone?: string;
}

export interface Notification {
  id: string;
  reminderId: string;
  contactId: string;
  message: string;
  channel: NotificationChannel['type'];
  sentAt: Date;
  deliveryStatus: 'delivered' | 'failed' | 'pending' | 'read';
  deliveryMethod: 'email' | 'sms' | 'whatsapp' | 'voice' | 'push';
  cost?: number;
  errorMessage?: string;
}

export interface ReminderTemplate {
  id: string;
  userId: string;
  name: string;
  title: string;
  message: string;
  reminderType: Reminder['reminderType'];
  isPublic: boolean;
  variables: TemplateVariable[];
  defaultChannels: NotificationChannel[];
  createdAt: Date;
  usageCount: number;
}

export interface TemplateVariable {
  name: string;
  type: 'text' | 'number' | 'date' | 'email' | 'phone';
  required: boolean;
  defaultValue?: string;
  description?: string;
}

export interface ReminderAnalytics {
  totalSent: number;
  deliveryRate: number;
  openRate?: number;
  responseRate?: number;
  costBreakdown: {
    email: number;
    sms: number;
    whatsapp: number;
    voice: number;
  };
  channelPerformance: {
    [key in NotificationChannel['type']]?: {
      sent: number;
      delivered: number;
      failed: number;
      cost: number;
    };
  };
}

export interface SubscriptionPlan {
  id: string;
  name: string;
  price: number;
  interval: 'month' | 'year';
  features: PlanFeature[];
  limits: PlanLimits;
  stripePriceId: string;
}

export interface PlanFeature {
  name: string;
  included: boolean;
  limit?: number;
}

export interface PlanLimits {
  contacts: number;
  remindersPerMonth: number;
  notificationChannels: NotificationChannel['type'][];
  templates: number;
  analytics: boolean;
  apiAccess: boolean;
  support: 'community' | 'email' | 'priority';
}

export interface UserAnalytics {
  totalReminders: number;
  totalContacts: number;
  totalNotificationsSent: number;
  averageDeliveryRate: number;
  monthlyUsage: {
    month: string;
    reminders: number;
    notifications: number;
    cost: number;
  }[];
  channelDistribution: {
    [key in NotificationChannel['type']]?: number;
  };
  topPerformingTypes: {
    type: Reminder['reminderType'];
    count: number;
    successRate: number;
  }[];
}

export interface CalendarIntegration {
  id: string;
  userId: string;
  provider: 'google' | 'outlook' | 'apple';
  accessToken: string;
  refreshToken?: string;
  calendarId: string;
  calendarName: string;
  syncEnabled: boolean;
  lastSync?: Date;
}

export interface BulkOperation {
  id: string;
  userId: string;
  type: 'send_reminder' | 'update_contacts' | 'delete_reminders';
  status: 'pending' | 'processing' | 'completed' | 'failed';
  totalItems: number;
  processedItems: number;
  failedItems: number;
  results?: unknown[];
  createdAt: Date;
  completedAt?: Date;
  errorLog?: string[];
}
