'use client';

import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Textarea } from '@/components/ui/textarea';
import { reminderStore } from '@/lib/store';
import { User } from '@/lib/types';

interface SettingsProps {
  userId: string;
}

export function Settings({ userId }: SettingsProps) {
  const currentUser = reminderStore.getCurrentUser();
  const [userSettings, setUserSettings] = useState({
    name: currentUser?.name || '',
    email: currentUser?.email || '',
    businessName: currentUser?.businessName || '',
    phone: currentUser?.phone || '',
    emailNotifications: true,
    smsNotifications: false,
    reminderSound: true,
    defaultReminderTime: '09:00',
    timezone: 'America/New_York',
  });

  const handleSave = () => {
    if (currentUser) {
      const updatedUser: User = {
        ...currentUser,
        name: userSettings.name,
        email: userSettings.email,
        businessName: userSettings.businessName || undefined,
        phone: userSettings.phone || undefined,
      };
      reminderStore.setCurrentUser(updatedUser);
    }
  };

  const handleExportData = () => {
    const contacts = reminderStore.getContacts(userId);
    const reminders = reminderStore.getReminders(userId);
    const data = {
      contacts,
      reminders,
      exportedAt: new Date().toISOString(),
    };

    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `reminder-app-data-${new Date().toISOString().split('T')[0]}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleClearData = () => {
    if (confirm('Are you sure you want to clear all data? This action cannot be undone.')) {
      localStorage.removeItem('reminderApp');
      window.location.reload();
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold">Settings</h1>
        <p className="text-gray-600">Manage your account and app preferences</p>
      </div>

      {/* Profile Settings */}
      <Card>
        <CardHeader>
          <CardTitle>Profile Information</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <Label htmlFor="name">Full Name</Label>
              <Input
                id="name"
                value={userSettings.name}
                onChange={(e) => setUserSettings(prev => ({ ...prev, name: e.target.value }))}
                placeholder="Enter your full name"
              />
            </div>
            <div>
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                value={userSettings.email}
                onChange={(e) => setUserSettings(prev => ({ ...prev, email: e.target.value }))}
                placeholder="your@email.com"
              />
            </div>
            <div>
              <Label htmlFor="businessName">Business Name (Optional)</Label>
              <Input
                id="businessName"
                value={userSettings.businessName}
                onChange={(e) => setUserSettings(prev => ({ ...prev, businessName: e.target.value }))}
                placeholder="Your business name"
              />
            </div>
            <div>
              <Label htmlFor="phone">Phone Number</Label>
              <Input
                id="phone"
                value={userSettings.phone}
                onChange={(e) => setUserSettings(prev => ({ ...prev, phone: e.target.value }))}
                placeholder="+1 234 567 8900"
              />
            </div>
          </div>
          <Button onClick={handleSave}>Save Profile</Button>
        </CardContent>
      </Card>

      {/* Notification Settings */}
      <Card>
        <CardHeader>
          <CardTitle>Notification Preferences</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <Label>Email Notifications</Label>
              <p className="text-sm text-gray-600">Receive reminder notifications via email</p>
            </div>
            <Switch
              checked={userSettings.emailNotifications}
              onCheckedChange={(checked) => setUserSettings(prev => ({ ...prev, emailNotifications: checked }))}
            />
          </div>
          <div className="flex items-center justify-between">
            <div>
              <Label>SMS Notifications</Label>
              <p className="text-sm text-gray-600">Receive reminder notifications via SMS</p>
            </div>
            <Switch
              checked={userSettings.smsNotifications}
              onCheckedChange={(checked) => setUserSettings(prev => ({ ...prev, smsNotifications: checked }))}
            />
          </div>
          <div className="flex items-center justify-between">
            <div>
              <Label>Reminder Sound</Label>
              <p className="text-sm text-gray-600">Play sound for reminder notifications</p>
            </div>
            <Switch
              checked={userSettings.reminderSound}
              onCheckedChange={(checked) => setUserSettings(prev => ({ ...prev, reminderSound: checked }))}
            />
          </div>
        </CardContent>
      </Card>

      {/* Default Settings */}
      <Card>
        <CardHeader>
          <CardTitle>Default Settings</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <Label htmlFor="defaultTime">Default Reminder Time</Label>
            <Input
              id="defaultTime"
              type="time"
              value={userSettings.defaultReminderTime}
              onChange={(e) => setUserSettings(prev => ({ ...prev, defaultReminderTime: e.target.value }))}
            />
          </div>
          <div>
            <Label htmlFor="timezone">Timezone</Label>
            <select
              id="timezone"
              value={userSettings.timezone}
              onChange={(e) => setUserSettings(prev => ({ ...prev, timezone: e.target.value }))}
              className="w-full p-2 border rounded-md"
            >
              <option value="America/New_York">Eastern Time (ET)</option>
              <option value="America/Chicago">Central Time (CT)</option>
              <option value="America/Denver">Mountain Time (MT)</option>
              <option value="America/Los_Angeles">Pacific Time (PT)</option>
              <option value="UTC">UTC</option>
            </select>
          </div>
        </CardContent>
      </Card>

      {/* Data Management */}
      <Card>
        <CardHeader>
          <CardTitle>Data Management</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <h3 className="font-medium mb-2">Export Data</h3>
            <p className="text-sm text-gray-600 mb-3">
              Download all your contacts and reminders as a JSON file
            </p>
            <Button variant="outline" onClick={handleExportData}>
              Export Data
            </Button>
          </div>
          <div className="border-t pt-4">
            <h3 className="font-medium mb-2 text-red-700">Danger Zone</h3>
            <p className="text-sm text-gray-600 mb-3">
              Clear all data from this app. This action cannot be undone.
            </p>
            <Button variant="destructive" onClick={handleClearData}>
              Clear All Data
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* App Information */}
      <Card>
        <CardHeader>
          <CardTitle>About RemindMe</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="text-sm text-gray-600 space-y-2">
            <p><strong>Version:</strong> 1.0.0</p>
            <p><strong>Last Updated:</strong> {new Date().toLocaleDateString()}</p>
            <p><strong>Data Storage:</strong> Local Storage (your data stays on your device)</p>
          </div>
          <div className="text-sm text-gray-600">
            <h4 className="font-medium text-gray-900 mb-2">Features:</h4>
            <ul className="list-disc list-inside space-y-1">
              <li>Create and manage contacts</li>
              <li>Schedule one-time and recurring reminders</li>
              <li>Multiple reminder types (payment, medical, etc.)</li>
              <li>Template system for reusable messages</li>
              <li>Mobile-responsive design</li>
              <li>Local data storage for privacy</li>
            </ul>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
