'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { reminderStore } from '@/lib/store';
import { Reminder } from '@/lib/types';
import { format, isToday, isTomorrow, isThisWeek } from 'date-fns';

interface DashboardProps {
  userId: string;
  onCreateReminder: () => void;
  onViewContacts: () => void;
}

export function Dashboard({ userId, onCreateReminder, onViewContacts }: DashboardProps) {
  const reminders = reminderStore.getReminders(userId);
  const contacts = reminderStore.getContacts(userId);
  const upcomingReminders = reminderStore.getUpcomingReminders(userId, 7);

  const stats = {
    totalReminders: reminders.length,
    activeReminders: reminders.filter(r => r.status === 'scheduled').length,
    totalContacts: contacts.length,
    todayReminders: reminders.filter(r => r.status === 'scheduled' && isToday(r.scheduledFor)).length,
    weekReminders: reminders.filter(r => r.status === 'scheduled' && isThisWeek(r.scheduledFor)).length,
  };

  const priorityColors = {
    low: 'bg-green-100 text-green-800',
    medium: 'bg-yellow-100 text-yellow-800',
    high: 'bg-red-100 text-red-800',
  };

  const getDateLabel = (date: Date) => {
    if (isToday(date)) return 'Today';
    if (isTomorrow(date)) return 'Tomorrow';
    return format(date, 'MMM d, yyyy');
  };

  const getTimeLabel = (date: Date) => {
    return format(date, 'h:mm a');
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold">Dashboard</h1>
          <p className="text-gray-600">Manage your reminders and contacts</p>
        </div>
        <Button onClick={onCreateReminder} className="w-full sm:w-auto">
          <span className="mr-2">+</span>
          Create Reminder
        </Button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-gray-600">Total Reminders</CardTitle>
          </CardHeader>
          <CardContent className="pt-0">
            <div className="text-2xl font-bold">{stats.totalReminders}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-gray-600">Active</CardTitle>
          </CardHeader>
          <CardContent className="pt-0">
            <div className="text-2xl font-bold text-blue-600">{stats.activeReminders}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-gray-600">Today</CardTitle>
          </CardHeader>
          <CardContent className="pt-0">
            <div className="text-2xl font-bold text-orange-600">{stats.todayReminders}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-gray-600">Contacts</CardTitle>
          </CardHeader>
          <CardContent className="pt-0">
            <div className="text-2xl font-bold text-green-600">{stats.totalContacts}</div>
          </CardContent>
        </Card>
      </div>

      {/* Quick Actions */}
      <Card>
        <CardHeader>
          <CardTitle>Quick Actions</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <Button variant="outline" onClick={onCreateReminder} className="h-20 flex flex-col gap-2">
              <span className="text-2xl">⏰</span>
              <span>New Reminder</span>
            </Button>
            <Button variant="outline" onClick={onViewContacts} className="h-20 flex flex-col gap-2">
              <span className="text-2xl">👥</span>
              <span>Manage Contacts</span>
            </Button>
            <Button variant="outline" className="h-20 flex flex-col gap-2">
              <span className="text-2xl">📊</span>
              <span>View Reports</span>
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Upcoming Reminders */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle>Upcoming Reminders</CardTitle>
          <Badge variant="secondary">{upcomingReminders.length}</Badge>
        </CardHeader>
        <CardContent>
          {upcomingReminders.length === 0 ? (
            <div className="text-center py-8 text-gray-500">
              <p className="text-lg mb-2">🎉 No upcoming reminders!</p>
              <p>You're all caught up. Create a new reminder to get started.</p>
            </div>
          ) : (
            <div className="space-y-4">
              {upcomingReminders.slice(0, 5).map((reminder) => {
                const recipientCount = reminder.recipients.length;
                const recipientNames = reminder.recipients
                  .map(id => reminderStore.getContact(id)?.name)
                  .filter(Boolean)
                  .slice(0, 2);

                return (
                  <div key={reminder.id} className="flex items-start gap-4 p-4 border rounded-lg">
                    <div className="flex-1 space-y-2">
                      <div className="flex items-center gap-2">
                        <h3 className="font-medium">{reminder.title}</h3>
                        <Badge className={priorityColors[reminder.priority]}>
                          {reminder.priority}
                        </Badge>
                        {reminder.isRecurring && (
                          <Badge variant="outline">Recurring</Badge>
                        )}
                      </div>
                      <p className="text-sm text-gray-600 line-clamp-2">{reminder.message}</p>
                      <div className="flex flex-wrap items-center gap-2 text-sm text-gray-500">
                        <span>📅 {getDateLabel(reminder.scheduledFor)}</span>
                        <span>🕐 {getTimeLabel(reminder.scheduledFor)}</span>
                        <span>
                          👥 {recipientNames.join(', ')}
                          {recipientCount > 2 && ` +${recipientCount - 2} more`}
                        </span>
                      </div>
                    </div>
                    <div className="text-right space-y-1">
                      <div className="text-lg">
                        {reminder.reminderType === 'payment' && '💰'}
                        {reminder.reminderType === 'medical' && '💊'}
                        {reminder.reminderType === 'appointment' && '📅'}
                        {reminder.reminderType === 'family' && '👨‍👩‍👧‍👦'}
                        {reminder.reminderType === 'general' && '📝'}
                      </div>
                    </div>
                  </div>
                );
              })}
              {upcomingReminders.length > 5 && (
                <div className="text-center pt-4">
                  <Button variant="outline">
                    View All {upcomingReminders.length} Upcoming Reminders
                  </Button>
                </div>
              )}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Recent Activity */}
      <Card>
        <CardHeader>
          <CardTitle>Recent Activity</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {reminders
              .filter(r => r.status === 'sent')
              .sort((a, b) => (b.lastSent?.getTime() || 0) - (a.lastSent?.getTime() || 0))
              .slice(0, 3)
              .map((reminder) => (
                <div key={reminder.id} className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
                  <div className="w-8 h-8 bg-green-100 rounded-full flex items-center justify-center">
                    <span className="text-green-600 text-sm">✓</span>
                  </div>
                  <div className="flex-1">
                    <p className="font-medium">{reminder.title}</p>
                    <p className="text-sm text-gray-600">
                      Sent to {reminder.recipients.length} recipient{reminder.recipients.length !== 1 ? 's' : ''}
                      {reminder.lastSent && ` • ${format(reminder.lastSent, 'MMM d, h:mm a')}`}
                    </p>
                  </div>
                </div>
              ))}
            {reminders.filter(r => r.status === 'sent').length === 0 && (
              <p className="text-gray-500 text-center py-4">No recent activity</p>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
