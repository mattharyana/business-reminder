import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  RefreshControl,
  Dimensions,
} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialIcons';
import { useFocusEffect } from '@react-navigation/native';
import { ReminderStore } from '../services/ReminderStore';
import { NotificationService } from '../services/NotificationService';
import { Reminder, Contact, User } from '../types';

const { width } = Dimensions.get('window');

interface DashboardScreenProps {
  navigation: any;
}

export default function DashboardScreen({ navigation }: DashboardScreenProps) {
  const [user, setUser] = useState<User | null>(null);
  const [reminders, setReminders] = useState<Reminder[]>([]);
  const [contacts, setContacts] = useState<Contact[]>([]);
  const [upcomingReminders, setUpcomingReminders] = useState<Reminder[]>([]);
  const [isRefreshing, setIsRefreshing] = useState(false);

  useFocusEffect(() => {
    loadData();
  });

  const loadData = async () => {
    try {
      const currentUser = await ReminderStore.getCurrentUser();
      if (!currentUser) return;

      setUser(currentUser);

      const userReminders = await ReminderStore.getReminders(currentUser.id);
      const userContacts = await ReminderStore.getContacts(currentUser.id);
      const upcoming = await ReminderStore.getUpcomingReminders(currentUser.id, 7);

      setReminders(userReminders);
      setContacts(userContacts);
      setUpcomingReminders(upcoming);
    } catch (error) {
      console.error('Error loading dashboard data:', error);
    }
  };

  const handleRefresh = async () => {
    setIsRefreshing(true);
    await loadData();
    setIsRefreshing(false);
  };

  const stats = {
    totalReminders: reminders.length,
    activeReminders: reminders.filter(r => r.status === 'scheduled').length,
    totalContacts: contacts.length,
    todayReminders: reminders.filter(r =>
      r.status === 'scheduled' &&
      new Date(r.scheduledFor).toDateString() === new Date().toDateString()
    ).length,
  };

  const formatDate = (date: Date) => {
    const now = new Date();
    const tomorrow = new Date(now);
    tomorrow.setDate(tomorrow.getDate() + 1);

    if (date.toDateString() === now.toDateString()) {
      return 'Today';
    } else if (date.toDateString() === tomorrow.toDateString()) {
      return 'Tomorrow';
    } else {
      return date.toLocaleDateString();
    }
  };

  const formatTime = (date: Date) => {
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  const getContactName = (contactId: string) => {
    const contact = contacts.find(c => c.id === contactId);
    return contact?.name || 'Unknown Contact';
  };

  const reminderTypeIcons = {
    payment: 'payments',
    medical: 'local-pharmacy',
    appointment: 'event',
    family: 'family-restroom',
    general: 'note',
  };

  return (
    <ScrollView
      style={styles.container}
      refreshControl={
        <RefreshControl refreshing={isRefreshing} onRefresh={handleRefresh} />
      }
    >
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.greeting}>
          Good {new Date().getHours() < 12 ? 'morning' : new Date().getHours() < 18 ? 'afternoon' : 'evening'}
        </Text>
        <Text style={styles.userName}>{user?.name}</Text>

        {user?.subscriptionTier === 'free' && (
          <TouchableOpacity
            style={styles.upgradeButton}
            onPress={() => navigation.navigate('Pricing')}
          >
            <Text style={styles.upgradeText}>
              {user.notificationCredits} credits left • Upgrade
            </Text>
          </TouchableOpacity>
        )}
      </View>

      {/* Stats Cards */}
      <View style={styles.statsContainer}>
        <View style={styles.statsRow}>
          <View style={[styles.statCard, styles.statCardBlue]}>
            <Text style={styles.statNumber}>{stats.totalReminders}</Text>
            <Text style={styles.statLabel}>Total Reminders</Text>
          </View>
          <View style={[styles.statCard, styles.statCardGreen]}>
            <Text style={styles.statNumber}>{stats.activeReminders}</Text>
            <Text style={styles.statLabel}>Active</Text>
          </View>
        </View>
        <View style={styles.statsRow}>
          <View style={[styles.statCard, styles.statCardOrange]}>
            <Text style={styles.statNumber}>{stats.todayReminders}</Text>
            <Text style={styles.statLabel}>Today</Text>
          </View>
          <View style={[styles.statCard, styles.statCardPurple]}>
            <Text style={styles.statNumber}>{stats.totalContacts}</Text>
            <Text style={styles.statLabel}>Contacts</Text>
          </View>
        </View>
      </View>

      {/* Quick Actions */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Quick Actions</Text>
        <View style={styles.actionsContainer}>
          <TouchableOpacity
            style={styles.actionButton}
            onPress={() => navigation.navigate('CreateReminder')}
          >
            <Icon name="alarm-add" size={24} color="#3B82F6" />
            <Text style={styles.actionText}>New Reminder</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.actionButton}
            onPress={() => navigation.navigate('Contacts')}
          >
            <Icon name="person-add" size={24} color="#10B981" />
            <Text style={styles.actionText}>Add Contact</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.actionButton}
            onPress={() => navigation.navigate('Templates')}
          >
            <Icon name="library-books" size={24} color="#F59E0B" />
            <Text style={styles.actionText}>Templates</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Upcoming Reminders */}
      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Upcoming Reminders</Text>
          <TouchableOpacity onPress={() => navigation.navigate('Reminders')}>
            <Text style={styles.seeAllText}>See All</Text>
          </TouchableOpacity>
        </View>

        {upcomingReminders.length === 0 ? (
          <View style={styles.emptyState}>
            <Icon name="check-circle" size={48} color="#10B981" />
            <Text style={styles.emptyStateTitle}>All caught up!</Text>
            <Text style={styles.emptyStateText}>
              No upcoming reminders. Create a new one to get started.
            </Text>
            <TouchableOpacity
              style={styles.createButton}
              onPress={() => navigation.navigate('CreateReminder')}
            >
              <Text style={styles.createButtonText}>Create Reminder</Text>
            </TouchableOpacity>
          </View>
        ) : (
          <View style={styles.remindersList}>
            {upcomingReminders.slice(0, 3).map((reminder) => (
              <View key={reminder.id} style={styles.reminderCard}>
                <View style={styles.reminderIcon}>
                  <Icon
                    name={reminderTypeIcons[reminder.reminderType]}
                    size={20}
                    color="#3B82F6"
                  />
                </View>
                <View style={styles.reminderContent}>
                  <Text style={styles.reminderTitle}>{reminder.title}</Text>
                  <Text style={styles.reminderMessage} numberOfLines={2}>
                    {reminder.message}
                  </Text>
                  <View style={styles.reminderMeta}>
                    <Text style={styles.reminderDate}>
                      {formatDate(new Date(reminder.scheduledFor))} • {formatTime(new Date(reminder.scheduledFor))}
                    </Text>
                    <Text style={styles.reminderRecipients}>
                      To: {reminder.recipients.map(getContactName).slice(0, 2).join(', ')}
                      {reminder.recipients.length > 2 && ` +${reminder.recipients.length - 2} more`}
                    </Text>
                  </View>
                </View>
                <View style={styles.reminderActions}>
                  <TouchableOpacity style={styles.actionIconButton}>
                    <Icon name="edit" size={18} color="#6B7280" />
                  </TouchableOpacity>
                </View>
              </View>
            ))}
          </View>
        )}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F9FAFB',
  },
  header: {
    padding: 20,
    paddingTop: 10,
  },
  greeting: {
    fontSize: 16,
    color: '#6B7280',
  },
  userName: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#111827',
    marginTop: 4,
  },
  upgradeButton: {
    marginTop: 12,
    backgroundColor: '#FEF3C7',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
    alignSelf: 'flex-start',
  },
  upgradeText: {
    color: '#92400E',
    fontSize: 12,
    fontWeight: '600',
  },
  statsContainer: {
    paddingHorizontal: 20,
    marginBottom: 24,
  },
  statsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  statCard: {
    width: (width - 52) / 2,
    backgroundColor: '#FFFFFF',
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
  },
  statCardBlue: {
    borderLeftWidth: 4,
    borderLeftColor: '#3B82F6',
  },
  statCardGreen: {
    borderLeftWidth: 4,
    borderLeftColor: '#10B981',
  },
  statCardOrange: {
    borderLeftWidth: 4,
    borderLeftColor: '#F59E0B',
  },
  statCardPurple: {
    borderLeftWidth: 4,
    borderLeftColor: '#8B5CF6',
  },
  statNumber: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#111827',
  },
  statLabel: {
    fontSize: 12,
    color: '#6B7280',
    marginTop: 4,
  },
  section: {
    paddingHorizontal: 20,
    marginBottom: 24,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#111827',
  },
  seeAllText: {
    color: '#3B82F6',
    fontSize: 14,
    fontWeight: '500',
  },
  actionsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  actionButton: {
    backgroundColor: '#FFFFFF',
    width: (width - 60) / 3,
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
  actionText: {
    marginTop: 8,
    fontSize: 12,
    fontWeight: '500',
    color: '#111827',
    textAlign: 'center',
  },
  emptyState: {
    backgroundColor: '#FFFFFF',
    padding: 32,
    borderRadius: 12,
    alignItems: 'center',
  },
  emptyStateTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#111827',
    marginTop: 16,
  },
  emptyStateText: {
    fontSize: 14,
    color: '#6B7280',
    textAlign: 'center',
    marginTop: 8,
    marginBottom: 24,
  },
  createButton: {
    backgroundColor: '#3B82F6',
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 8,
  },
  createButtonText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '600',
  },
  remindersList: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    overflow: 'hidden',
  },
  reminderCard: {
    flexDirection: 'row',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
  },
  reminderIcon: {
    width: 40,
    height: 40,
    backgroundColor: '#EEF2FF',
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  reminderContent: {
    flex: 1,
  },
  reminderTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#111827',
  },
  reminderMessage: {
    fontSize: 14,
    color: '#6B7280',
    marginTop: 4,
  },
  reminderMeta: {
    marginTop: 8,
  },
  reminderDate: {
    fontSize: 12,
    color: '#3B82F6',
    fontWeight: '500',
  },
  reminderRecipients: {
    fontSize: 12,
    color: '#6B7280',
    marginTop: 2,
  },
  reminderActions: {
    justifyContent: 'center',
    marginLeft: 8,
  },
  actionIconButton: {
    padding: 8,
  },
});
