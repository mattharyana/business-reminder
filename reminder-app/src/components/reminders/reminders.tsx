'use client';

import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Switch } from '@/components/ui/switch';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Calendar } from '@/components/ui/calendar';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '@/components/ui/alert-dialog';
import { reminderStore } from '@/lib/store';
import { Reminder, Contact } from '@/lib/types';
import { format, addDays, addWeeks, addMonths } from 'date-fns';

interface RemindersProps {
  userId: string;
}

export function Reminders({ userId }: RemindersProps) {
  const [reminders, setReminders] = useState<Reminder[]>(reminderStore.getReminders(userId));
  const [contacts] = useState<Contact[]>(reminderStore.getContacts(userId));
  const [showCreateDialog, setShowCreateDialog] = useState(false);
  const [activeTab, setActiveTab] = useState<'all' | 'scheduled' | 'sent' | 'failed'>('all');

  const [formData, setFormData] = useState({
    title: '',
    message: '',
    reminderType: 'general' as Reminder['reminderType'],
    priority: 'medium' as Reminder['priority'],
    recipients: [] as string[],
    scheduledDate: new Date(),
    scheduledTime: '09:00',
    isRecurring: false,
    recurringFrequency: 'daily' as 'daily' | 'weekly' | 'monthly' | 'yearly',
    recurringInterval: 1,
    recurringEndDate: undefined as Date | undefined,
    recurringMaxOccurrences: undefined as number | undefined,
  });

  const filteredReminders = reminders.filter(reminder => {
    if (activeTab === 'all') return true;
    return reminder.status === activeTab;
  });

  const resetForm = () => {
    setFormData({
      title: '',
      message: '',
      reminderType: 'general',
      priority: 'medium',
      recipients: [],
      scheduledDate: new Date(),
      scheduledTime: '09:00',
      isRecurring: false,
      recurringFrequency: 'daily',
      recurringInterval: 1,
      recurringEndDate: undefined,
      recurringMaxOccurrences: undefined,
    });
  };

  const handleSubmit = () => {
    if (!formData.title.trim() || !formData.message.trim() || formData.recipients.length === 0) {
      return;
    }

    const [hours, minutes] = formData.scheduledTime.split(':').map(Number);
    const scheduledFor = new Date(formData.scheduledDate);
    scheduledFor.setHours(hours, minutes, 0, 0);

    const reminderData = {
      userId,
      title: formData.title.trim(),
      message: formData.message.trim(),
      reminderType: formData.reminderType,
      priority: formData.priority,
      recipients: formData.recipients,
      recipientType: formData.recipients.length === 1 ? 'single' as const : 'multiple' as const,
      scheduledFor,
      status: 'scheduled' as const,
      isRecurring: formData.isRecurring,
      notificationChannels: [{ type: 'email' as const, enabled: true }],
      recurringPattern: formData.isRecurring ? {
        frequency: formData.recurringFrequency,
        interval: formData.recurringInterval,
        endDate: formData.recurringEndDate,
        maxOccurrences: formData.recurringMaxOccurrences,
      } : undefined,
    };

    reminderStore.addReminder(reminderData);
    setReminders(reminderStore.getReminders(userId));
    resetForm();
    setShowCreateDialog(false);
  };

  const handleDelete = (reminderId: string) => {
    reminderStore.deleteReminder(reminderId);
    setReminders(reminderStore.getReminders(userId));
  };

  const handleSend = (reminderId: string) => {
    reminderStore.updateReminder(reminderId, {
      status: 'sent',
      lastSent: new Date()
    });
    setReminders(reminderStore.getReminders(userId));
  };

  const getContactName = (contactId: string) => {
    const contact = contacts.find(c => c.id === contactId);
    return contact?.name || 'Unknown Contact';
  };

  const priorityColors = {
    low: 'bg-green-100 text-green-800',
    medium: 'bg-yellow-100 text-yellow-800',
    high: 'bg-red-100 text-red-800',
  };

  const statusColors = {
    scheduled: 'bg-blue-100 text-blue-800',
    sent: 'bg-green-100 text-green-800',
    failed: 'bg-red-100 text-red-800',
    cancelled: 'bg-gray-100 text-gray-800',
    draft: 'bg-yellow-100 text-yellow-800',
  };

  const reminderTypeIcons = {
    payment: '💰',
    medical: '💊',
    appointment: '📅',
    family: '👨‍👩‍👧‍👦',
    general: '📝',
  };

  const getNextOccurrence = (reminder: Reminder) => {
    if (!reminder.isRecurring || !reminder.recurringPattern) return null;

    const pattern = reminder.recurringPattern;
    let next = new Date(reminder.scheduledFor);

    switch (pattern.frequency) {
      case 'daily':
        next = addDays(next, pattern.interval);
        break;
      case 'weekly':
        next = addWeeks(next, pattern.interval);
        break;
      case 'monthly':
        next = addMonths(next, pattern.interval);
        break;
      case 'yearly':
        next = new Date(next.setFullYear(next.getFullYear() + pattern.interval));
        break;
    }

    return next;
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold">Reminders</h1>
          <p className="text-gray-600">Create and manage your reminders</p>
        </div>
        <Dialog open={showCreateDialog} onOpenChange={(open) => {
          setShowCreateDialog(open);
          if (!open) resetForm();
        }}>
          <DialogTrigger asChild>
            <Button className="w-full sm:w-auto">
              <span className="mr-2">+</span>
              Create Reminder
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-2xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>Create New Reminder</DialogTitle>
            </DialogHeader>
            <div className="space-y-6">
              {/* Basic Info */}
              <div className="space-y-4">
                <div>
                  <Label htmlFor="title">Title *</Label>
                  <Input
                    id="title"
                    value={formData.title}
                    onChange={(e) => setFormData(prev => ({ ...prev, title: e.target.value }))}
                    placeholder="Enter reminder title"
                  />
                </div>

                <div>
                  <Label htmlFor="message">Message *</Label>
                  <Textarea
                    id="message"
                    value={formData.message}
                    onChange={(e) => setFormData(prev => ({ ...prev, message: e.target.value }))}
                    placeholder="Enter your reminder message"
                    rows={4}
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="reminderType">Type</Label>
                    <Select
                      value={formData.reminderType}
                      onValueChange={(value: Reminder['reminderType']) =>
                        setFormData(prev => ({ ...prev, reminderType: value }))
                      }
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="general">📝 General</SelectItem>
                        <SelectItem value="payment">💰 Payment</SelectItem>
                        <SelectItem value="medical">💊 Medical</SelectItem>
                        <SelectItem value="appointment">📅 Appointment</SelectItem>
                        <SelectItem value="family">👨‍👩‍👧‍👦 Family</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div>
                    <Label htmlFor="priority">Priority</Label>
                    <Select
                      value={formData.priority}
                      onValueChange={(value: Reminder['priority']) =>
                        setFormData(prev => ({ ...prev, priority: value }))
                      }
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="low">Low</SelectItem>
                        <SelectItem value="medium">Medium</SelectItem>
                        <SelectItem value="high">High</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </div>

              {/* Recipients */}
              <div>
                <Label>Recipients *</Label>
                <div className="mt-2 space-y-2 max-h-32 overflow-y-auto border rounded-md p-2">
                  {contacts.length === 0 ? (
                    <p className="text-sm text-gray-500">No contacts available. Add contacts first.</p>
                  ) : (
                    contacts.map(contact => (
                      <label key={contact.id} className="flex items-center space-x-2 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={formData.recipients.includes(contact.id)}
                          onChange={(e) => {
                            if (e.target.checked) {
                              setFormData(prev => ({
                                ...prev,
                                recipients: [...prev.recipients, contact.id]
                              }));
                            } else {
                              setFormData(prev => ({
                                ...prev,
                                recipients: prev.recipients.filter(id => id !== contact.id)
                              }));
                            }
                          }}
                          className="rounded"
                        />
                        <span className="text-sm">{contact.name}</span>
                        {contact.email && (
                          <span className="text-xs text-gray-500">({contact.email})</span>
                        )}
                      </label>
                    ))
                  )}
                </div>
                {formData.recipients.length > 0 && (
                  <p className="text-sm text-gray-600 mt-1">
                    {formData.recipients.length} recipient{formData.recipients.length !== 1 ? 's' : ''} selected
                  </p>
                )}
              </div>

              {/* Scheduling */}
              <div className="space-y-4">
                <h3 className="font-medium">Scheduling</h3>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="date">Date</Label>
                    <Calendar
                      mode="single"
                      selected={formData.scheduledDate}
                      onSelect={(date) => date && setFormData(prev => ({ ...prev, scheduledDate: date }))}
                      disabled={(date) => date < new Date()}
                      className="rounded-md border"
                    />
                  </div>
                  <div>
                    <Label htmlFor="time">Time</Label>
                    <Input
                      id="time"
                      type="time"
                      value={formData.scheduledTime}
                      onChange={(e) => setFormData(prev => ({ ...prev, scheduledTime: e.target.value }))}
                    />
                  </div>
                </div>
              </div>

              {/* Recurring Options */}
              <div className="space-y-4">
                <div className="flex items-center space-x-2">
                  <Switch
                    id="recurring"
                    checked={formData.isRecurring}
                    onCheckedChange={(checked) => setFormData(prev => ({ ...prev, isRecurring: checked }))}
                  />
                  <Label htmlFor="recurring">Make this a recurring reminder</Label>
                </div>

                {formData.isRecurring && (
                  <div className="space-y-4 pl-6 border-l-2 border-gray-200">
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <Label>Frequency</Label>
                        <Select
                          value={formData.recurringFrequency}
                          onValueChange={(value: 'daily' | 'weekly' | 'monthly' | 'yearly') =>
                            setFormData(prev => ({ ...prev, recurringFrequency: value }))
                          }
                        >
                          <SelectTrigger>
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="daily">Daily</SelectItem>
                            <SelectItem value="weekly">Weekly</SelectItem>
                            <SelectItem value="monthly">Monthly</SelectItem>
                            <SelectItem value="yearly">Yearly</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      <div>
                        <Label>Every</Label>
                        <Input
                          type="number"
                          min="1"
                          value={formData.recurringInterval}
                          onChange={(e) => setFormData(prev => ({
                            ...prev,
                            recurringInterval: Number(e.target.value) || 1
                          }))}
                        />
                      </div>
                    </div>
                    <div>
                      <Label>Max Occurrences (optional)</Label>
                      <Input
                        type="number"
                        min="1"
                        placeholder="Leave empty for no limit"
                        value={formData.recurringMaxOccurrences || ''}
                        onChange={(e) => setFormData(prev => ({
                          ...prev,
                          recurringMaxOccurrences: e.target.value ? Number(e.target.value) : undefined
                        }))}
                      />
                    </div>
                  </div>
                )}
              </div>

              <div className="flex gap-2">
                <Button
                  onClick={handleSubmit}
                  disabled={!formData.title.trim() || !formData.message.trim() || formData.recipients.length === 0}
                  className="flex-1"
                >
                  Create Reminder
                </Button>
                <Button variant="outline" onClick={() => setShowCreateDialog(false)}>
                  Cancel
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {/* Tabs */}
      <Tabs value={activeTab} onValueChange={(value) => setActiveTab(value as 'all' | 'scheduled' | 'sent' | 'failed')}>
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="all">All ({reminders.length})</TabsTrigger>
          <TabsTrigger value="scheduled">Scheduled ({reminders.filter(r => r.status === 'scheduled').length})</TabsTrigger>
          <TabsTrigger value="sent">Sent ({reminders.filter(r => r.status === 'sent').length})</TabsTrigger>
          <TabsTrigger value="failed">Failed ({reminders.filter(r => r.status === 'failed').length})</TabsTrigger>
        </TabsList>

        <TabsContent value={activeTab} className="space-y-4">
          {filteredReminders.length === 0 ? (
            <Card>
              <CardContent className="py-12 text-center">
                <div className="text-4xl mb-4">⏰</div>
                <h3 className="text-lg font-medium mb-2">No reminders found</h3>
                <p className="text-gray-600 mb-4">
                  {activeTab === 'all'
                    ? "Create your first reminder to get started"
                    : `No ${activeTab} reminders`
                  }
                </p>
                {activeTab === 'all' && (
                  <Button onClick={() => setShowCreateDialog(true)}>
                    Create Your First Reminder
                  </Button>
                )}
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-4">
              {filteredReminders.map((reminder) => {
                const nextOccurrence = getNextOccurrence(reminder);

                return (
                  <Card key={reminder.id}>
                    <CardContent className="p-6">
                      <div className="flex items-start justify-between gap-4">
                        <div className="flex-1 space-y-3">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="text-xl">{reminderTypeIcons[reminder.reminderType]}</span>
                            <h3 className="font-medium text-lg">{reminder.title}</h3>
                            <Badge className={priorityColors[reminder.priority]}>
                              {reminder.priority}
                            </Badge>
                            <Badge className={statusColors[reminder.status]}>
                              {reminder.status}
                            </Badge>
                            {reminder.isRecurring && (
                              <Badge variant="outline">Recurring</Badge>
                            )}
                          </div>

                          <p className="text-gray-600 line-clamp-2">{reminder.message}</p>

                          <div className="flex flex-wrap items-center gap-4 text-sm text-gray-500">
                            <span>📅 {format(reminder.scheduledFor, 'MMM d, yyyy h:mm a')}</span>
                            <span>
                              👥 {reminder.recipients.map(getContactName).join(', ')}
                            </span>
                            {reminder.lastSent && (
                              <span>✅ Sent {format(reminder.lastSent, 'MMM d, h:mm a')}</span>
                            )}
                            {nextOccurrence && (
                              <span>🔄 Next: {format(nextOccurrence, 'MMM d, yyyy')}</span>
                            )}
                          </div>
                        </div>

                        <div className="flex gap-2">
                          {reminder.status === 'scheduled' && (
                            <Button
                              size="sm"
                              onClick={() => handleSend(reminder.id)}
                              className="bg-green-600 hover:bg-green-700"
                            >
                              Send Now
                            </Button>
                          )}
                          <AlertDialog>
                            <AlertDialogTrigger asChild>
                              <Button variant="outline" size="sm" className="text-red-600 hover:text-red-700">
                                Delete
                              </Button>
                            </AlertDialogTrigger>
                            <AlertDialogContent>
                              <AlertDialogHeader>
                                <AlertDialogTitle>Delete Reminder</AlertDialogTitle>
                                <AlertDialogDescription>
                                  Are you sure you want to delete "{reminder.title}"? This action cannot be undone.
                                </AlertDialogDescription>
                              </AlertDialogHeader>
                              <AlertDialogFooter>
                                <AlertDialogCancel>Cancel</AlertDialogCancel>
                                <AlertDialogAction
                                  onClick={() => handleDelete(reminder.id)}
                                  className="bg-red-600 hover:bg-red-700"
                                >
                                  Delete
                                </AlertDialogAction>
                              </AlertDialogFooter>
                            </AlertDialogContent>
                          </AlertDialog>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}
