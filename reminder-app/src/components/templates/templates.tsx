'use client';

import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { reminderStore } from '@/lib/store';
import { ReminderTemplate } from '@/lib/types';

interface TemplatesProps {
  userId: string;
}

export function Templates({ userId }: TemplatesProps) {
  const [templates, setTemplates] = useState<ReminderTemplate[]>(reminderStore.getTemplates(userId));
  const [showCreateDialog, setShowCreateDialog] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    title: '',
    message: '',
    reminderType: 'general' as ReminderTemplate['reminderType'],
    isPublic: false,
  });

  const resetForm = () => {
    setFormData({
      name: '',
      title: '',
      message: '',
      reminderType: 'general',
      isPublic: false,
    });
  };

  const handleSubmit = () => {
    if (!formData.name.trim() || !formData.title.trim() || !formData.message.trim()) {
      return;
    }

    reminderStore.addTemplate({
      userId,
      name: formData.name.trim(),
      title: formData.title.trim(),
      message: formData.message.trim(),
      reminderType: formData.reminderType,
      isPublic: formData.isPublic,
      variables: [],
      defaultChannels: [{ type: 'email', enabled: true }],
      usageCount: 0,
    });

    setTemplates(reminderStore.getTemplates(userId));
    resetForm();
    setShowCreateDialog(false);
  };

  const reminderTypeIcons = {
    payment: '💰',
    medical: '💊',
    appointment: '📅',
    family: '👨‍👩‍👧‍👦',
    general: '📝',
  };

  const myTemplates = templates.filter(t => t.userId === userId);
  const publicTemplates = templates.filter(t => t.isPublic && t.userId !== userId);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold">Templates</h1>
          <p className="text-gray-600">Create reusable reminder templates</p>
        </div>
        <Dialog open={showCreateDialog} onOpenChange={(open) => {
          setShowCreateDialog(open);
          if (!open) resetForm();
        }}>
          <DialogTrigger asChild>
            <Button className="w-full sm:w-auto">
              <span className="mr-2">+</span>
              Create Template
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-md">
            <DialogHeader>
              <DialogTitle>Create New Template</DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              <div>
                <Label htmlFor="name">Template Name *</Label>
                <Input
                  id="name"
                  value={formData.name}
                  onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                  placeholder="e.g., Payment Reminder"
                />
              </div>

              <div>
                <Label htmlFor="title">Reminder Title *</Label>
                <Input
                  id="title"
                  value={formData.title}
                  onChange={(e) => setFormData(prev => ({ ...prev, title: e.target.value }))}
                  placeholder="e.g., Payment Due Reminder"
                />
              </div>

              <div>
                <Label htmlFor="message">Message Template *</Label>
                <Textarea
                  id="message"
                  value={formData.message}
                  onChange={(e) => setFormData(prev => ({ ...prev, message: e.target.value }))}
                  placeholder="Use {name} for recipient name, {date} for date, etc."
                  rows={4}
                />
                <p className="text-xs text-gray-500 mt-1">
                  Tip: Use {"{name}"} for recipient name, {"{date}"} for dates, {"{amount}"} for amounts
                </p>
              </div>

              <div>
                <Label htmlFor="reminderType">Type</Label>
                <Select
                  value={formData.reminderType}
                  onValueChange={(value: ReminderTemplate['reminderType']) =>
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

              <div className="flex items-center space-x-2">
                <input
                  type="checkbox"
                  id="isPublic"
                  checked={formData.isPublic}
                  onChange={(e) => setFormData(prev => ({ ...prev, isPublic: e.target.checked }))}
                  className="rounded"
                />
                <Label htmlFor="isPublic" className="text-sm">
                  Make this template public (others can use it)
                </Label>
              </div>

              <div className="flex gap-2">
                <Button
                  onClick={handleSubmit}
                  disabled={!formData.name.trim() || !formData.title.trim() || !formData.message.trim()}
                  className="flex-1"
                >
                  Create Template
                </Button>
                <Button variant="outline" onClick={() => setShowCreateDialog(false)}>
                  Cancel
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {/* My Templates */}
      <div>
        <h2 className="text-xl font-semibold mb-4">My Templates ({myTemplates.length})</h2>
        {myTemplates.length === 0 ? (
          <Card>
            <CardContent className="py-8 text-center">
              <div className="text-4xl mb-4">📝</div>
              <h3 className="text-lg font-medium mb-2">No templates yet</h3>
              <p className="text-gray-600 mb-4">Create your first template to save time on recurring reminders</p>
              <Button onClick={() => setShowCreateDialog(true)}>
                Create Your First Template
              </Button>
            </CardContent>
          </Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {myTemplates.map((template) => (
              <Card key={template.id} className="hover:shadow-md transition-shadow">
                <CardHeader className="pb-2">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className="text-xl">{reminderTypeIcons[template.reminderType]}</span>
                      <CardTitle className="text-lg">{template.name}</CardTitle>
                    </div>
                    {template.isPublic && (
                      <Badge variant="secondary">Public</Badge>
                    )}
                  </div>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div>
                    <h4 className="font-medium text-sm text-gray-700">Title:</h4>
                    <p className="text-sm">{template.title}</p>
                  </div>
                  <div>
                    <h4 className="font-medium text-sm text-gray-700">Message:</h4>
                    <p className="text-sm text-gray-600 line-clamp-3">{template.message}</p>
                  </div>
                  <div className="flex gap-2 pt-2">
                    <Button variant="outline" size="sm" className="flex-1">
                      Use Template
                    </Button>
                    <Button variant="outline" size="sm">
                      Edit
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>

      {/* Public Templates */}
      {publicTemplates.length > 0 && (
        <div>
          <h2 className="text-xl font-semibold mb-4">Public Templates ({publicTemplates.length})</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {publicTemplates.map((template) => (
              <Card key={template.id} className="hover:shadow-md transition-shadow">
                <CardHeader className="pb-2">
                  <div className="flex items-center gap-2">
                    <span className="text-xl">{reminderTypeIcons[template.reminderType]}</span>
                    <CardTitle className="text-lg">{template.name}</CardTitle>
                  </div>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div>
                    <h4 className="font-medium text-sm text-gray-700">Title:</h4>
                    <p className="text-sm">{template.title}</p>
                  </div>
                  <div>
                    <h4 className="font-medium text-sm text-gray-700">Message:</h4>
                    <p className="text-sm text-gray-600 line-clamp-3">{template.message}</p>
                  </div>
                  <div className="pt-2">
                    <Button variant="outline" size="sm" className="w-full">
                      Use Template
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
