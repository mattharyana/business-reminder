'use client';

import { User, Contact, Reminder, ContactGroup, ReminderTemplate } from './types';

class ReminderStore {
  private currentUser: User | null = null;
  private contacts: Contact[] = [];
  private reminders: Reminder[] = [];
  private contactGroups: ContactGroup[] = [];
  private templates: ReminderTemplate[] = [];

  constructor() {
    this.loadFromStorage();
  }

  // User management
  setCurrentUser(user: User) {
    this.currentUser = user;
    this.saveToStorage();
  }

  getCurrentUser(): User | null {
    return this.currentUser;
  }

  // Contact management
  addContact(contact: Omit<Contact, 'id' | 'createdAt' | 'updatedAt'>): Contact {
    const newContact: Contact = {
      ...contact,
      id: this.generateId(),
      groupIds: contact.groupIds || [],
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    this.contacts.push(newContact);
    this.saveToStorage();
    return newContact;
  }

  updateContact(id: string, updates: Partial<Contact>): Contact | null {
    const index = this.contacts.findIndex(c => c.id === id);
    if (index === -1) return null;

    this.contacts[index] = {
      ...this.contacts[index],
      ...updates,
      updatedAt: new Date(),
    };
    this.saveToStorage();
    return this.contacts[index];
  }

  deleteContact(id: string): boolean {
    const index = this.contacts.findIndex(c => c.id === id);
    if (index === -1) return false;

    this.contacts.splice(index, 1);
    this.saveToStorage();
    return true;
  }

  getContacts(userId: string): Contact[] {
    return this.contacts.filter(c => c.userId === userId);
  }

  getContact(id: string): Contact | null {
    return this.contacts.find(c => c.id === id) || null;
  }

  // Reminder management
  addReminder(reminder: Omit<Reminder, 'id' | 'createdAt' | 'updatedAt'>): Reminder {
    const newReminder: Reminder = {
      ...reminder,
      id: this.generateId(),
      status: reminder.status || 'scheduled',
      notificationChannels: reminder.notificationChannels || [{ type: 'email', enabled: true }],
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    this.reminders.push(newReminder);
    this.saveToStorage();
    return newReminder;
  }

  updateReminder(id: string, updates: Partial<Reminder>): Reminder | null {
    const index = this.reminders.findIndex(r => r.id === id);
    if (index === -1) return null;

    this.reminders[index] = {
      ...this.reminders[index],
      ...updates,
      updatedAt: new Date(),
    };
    this.saveToStorage();
    return this.reminders[index];
  }

  deleteReminder(id: string): boolean {
    const index = this.reminders.findIndex(r => r.id === id);
    if (index === -1) return false;

    this.reminders.splice(index, 1);
    this.saveToStorage();
    return true;
  }

  getReminders(userId: string): Reminder[] {
    return this.reminders.filter(r => r.userId === userId);
  }

  getUpcomingReminders(userId: string, days: number = 7): Reminder[] {
    const now = new Date();
    const futureDate = new Date(now.getTime() + days * 24 * 60 * 60 * 1000);

    return this.reminders.filter(r =>
      r.userId === userId &&
      r.status === 'scheduled' &&
      r.scheduledFor >= now &&
      r.scheduledFor <= futureDate
    ).sort((a, b) => a.scheduledFor.getTime() - b.scheduledFor.getTime());
  }

  // Contact Groups
  addContactGroup(group: Omit<ContactGroup, 'id' | 'createdAt' | 'updatedAt'>): ContactGroup {
    const newGroup: ContactGroup = {
      ...group,
      id: this.generateId(),
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    this.contactGroups.push(newGroup);
    this.saveToStorage();
    return newGroup;
  }

  updateContactGroup(id: string, updates: Partial<ContactGroup>): ContactGroup | null {
    const index = this.contactGroups.findIndex(g => g.id === id);
    if (index === -1) return null;

    this.contactGroups[index] = {
      ...this.contactGroups[index],
      ...updates,
      updatedAt: new Date(),
    };
    this.saveToStorage();
    return this.contactGroups[index];
  }

  deleteContactGroup(id: string): boolean {
    const index = this.contactGroups.findIndex(g => g.id === id);
    if (index === -1) return false;

    this.contactGroups.splice(index, 1);
    this.saveToStorage();
    return true;
  }

  getContactGroups(userId: string): ContactGroup[] {
    return this.contactGroups.filter(g => g.userId === userId);
  }

  // Templates
  addTemplate(template: Omit<ReminderTemplate, 'id' | 'createdAt'>): ReminderTemplate {
    const newTemplate: ReminderTemplate = {
      ...template,
      id: this.generateId(),
      variables: template.variables || [],
      defaultChannels: template.defaultChannels || [{ type: 'email', enabled: true }],
      usageCount: 0,
      createdAt: new Date(),
    };
    this.templates.push(newTemplate);
    this.saveToStorage();
    return newTemplate;
  }

  updateTemplate(id: string, updates: Partial<ReminderTemplate>): ReminderTemplate | null {
    const index = this.templates.findIndex(t => t.id === id);
    if (index === -1) return null;

    this.templates[index] = {
      ...this.templates[index],
      ...updates,
    };
    this.saveToStorage();
    return this.templates[index];
  }

  deleteTemplate(id: string): boolean {
    const index = this.templates.findIndex(t => t.id === id);
    if (index === -1) return false;

    this.templates.splice(index, 1);
    this.saveToStorage();
    return true;
  }

  getTemplates(userId: string): ReminderTemplate[] {
    return this.templates.filter(t => t.userId === userId || t.isPublic);
  }

  // Utility methods
  private generateId(): string {
    return Math.random().toString(36).substr(2, 9) + Date.now().toString(36);
  }

  private saveToStorage() {
    if (typeof window !== 'undefined') {
      localStorage.setItem('reminderApp', JSON.stringify({
        currentUser: this.currentUser,
        contacts: this.contacts,
        reminders: this.reminders,
        contactGroups: this.contactGroups,
        templates: this.templates,
      }));
    }
  }

  private loadFromStorage() {
    if (typeof window !== 'undefined') {
      const data = localStorage.getItem('reminderApp');
      if (data) {
        try {
          const parsed = JSON.parse(data);

          // Handle legacy user data
          if (parsed.currentUser && !parsed.currentUser.subscriptionTier) {
            parsed.currentUser = {
              ...parsed.currentUser,
              subscriptionTier: 'free',
              subscriptionStatus: 'active',
              notificationCredits: 20,
            };
          }

          this.currentUser = parsed.currentUser;
          this.contacts = (parsed.contacts || []).map((c: Contact & { createdAt: string; updatedAt: string; lastContacted?: string }) => ({
            ...c,
            groupIds: c.groupIds || [],
            createdAt: new Date(c.createdAt),
            updatedAt: new Date(c.updatedAt),
            lastContacted: c.lastContacted ? new Date(c.lastContacted) : undefined,
          }));
          this.reminders = (parsed.reminders || []).map((r: Reminder & { scheduledFor: string; createdAt: string; updatedAt: string; lastSent?: string; recurringPattern?: { endDate?: string } }) => ({
            ...r,
            notificationChannels: r.notificationChannels || [{ type: 'email', enabled: true }],
            scheduledFor: new Date(r.scheduledFor),
            createdAt: new Date(r.createdAt),
            updatedAt: new Date(r.updatedAt),
            lastSent: r.lastSent ? new Date(r.lastSent) : undefined,
            recurringPattern: r.recurringPattern ? {
              ...r.recurringPattern,
              endDate: r.recurringPattern.endDate ? new Date(r.recurringPattern.endDate) : undefined,
            } : undefined,
          }));
          this.contactGroups = (parsed.contactGroups || []).map((g: ContactGroup & { createdAt: string; updatedAt?: string }) => ({
            ...g,
            createdAt: new Date(g.createdAt),
            updatedAt: g.updatedAt ? new Date(g.updatedAt) : new Date(g.createdAt),
          }));
          this.templates = (parsed.templates || []).map((t: ReminderTemplate & { createdAt: string }) => ({
            ...t,
            variables: t.variables || [],
            defaultChannels: t.defaultChannels || [{ type: 'email', enabled: true }],
            usageCount: t.usageCount || 0,
            createdAt: new Date(t.createdAt),
          }));
        } catch (error) {
          console.error('Error loading data from storage:', error);
        }
      }
    }
  }

  // Demo data initialization
  initializeDemoData(userId: string) {
    // Add demo contacts
    const demoContacts = [
      { name: 'John Smith', email: 'john@example.com', phone: '+1234567890', tags: ['customer'], notes: 'Regular customer', groupIds: [] },
      { name: 'Mary Johnson', email: 'mary@example.com', phone: '+1234567891', tags: ['patient'], notes: 'Weekly medication reminder', groupIds: [] },
      { name: 'Robert Brown', email: 'robert@example.com', phone: '+1234567892', tags: ['family'], notes: 'Dad - daily check-in', groupIds: [] },
    ];

    demoContacts.forEach(contact => {
      this.addContact({ ...contact, userId });
    });

    // Add demo templates
    const demoTemplates = [
      {
        userId,
        name: 'Payment Reminder',
        title: 'Payment Due Reminder',
        message: 'Hi {name}, this is a friendly reminder that your payment of ${amount} is due on {date}. Please contact us if you have any questions.',
        reminderType: 'payment' as const,
        isPublic: true,
        variables: [
          { name: 'name', type: 'text' as const, required: true, description: 'Customer name' },
          { name: 'amount', type: 'number' as const, required: true, description: 'Payment amount' },
          { name: 'date', type: 'date' as const, required: true, description: 'Due date' },
        ],
        defaultChannels: [{ type: 'email' as const, enabled: true }],
      },
      {
        userId,
        name: 'Medication Reminder',
        title: 'Take Your Medication',
        message: 'Hi {name}, this is your reminder to take your {medication} at {time}. Stay healthy!',
        reminderType: 'medical' as const,
        isPublic: true,
        variables: [
          { name: 'name', type: 'text' as const, required: true, description: 'Patient name' },
          { name: 'medication', type: 'text' as const, required: true, description: 'Medication name' },
          { name: 'time', type: 'text' as const, required: true, description: 'Time to take' },
        ],
        defaultChannels: [{ type: 'email' as const, enabled: true }],
      },
    ];

    demoTemplates.forEach(template => {
      this.addTemplate({ ...template, usageCount: 0 });
    });

    // Add demo contact group
    this.addContactGroup({
      userId,
      name: 'VIP Customers',
      description: 'High-value customers requiring special attention',
      contactIds: [],
      color: '#3B82F6',
    });
  }
}

export const reminderStore = new ReminderStore();
