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
import { NotificationChannels } from '@/components/notifications/notification-channels';
import { reminderStore } from '@/lib/store';
import { ReminderTemplate, TemplateVariable, NotificationChannel } from '@/lib/types';

interface EnhancedTemplatesProps {
  userId: string;
  subscriptionTier: 'free' | 'pro' | 'business';
}

export function EnhancedTemplates({ userId, subscriptionTier }: EnhancedTemplatesProps) {
  const [templates, setTemplates] = useState<ReminderTemplate[]>(reminderStore.getTemplates(userId));
  const [showCreateDialog, setShowCreateDialog] = useState(false);
  const [selectedTemplate, setSelectedTemplate] = useState<ReminderTemplate | null>(null);
  const [showPreview, setShowPreview] = useState(false);

  const [formData, setFormData] = useState({
    name: '',
    title: '',
    message: '',
    reminderType: 'general' as ReminderTemplate['reminderType'],
    isPublic: false,
    variables: [] as TemplateVariable[],
    defaultChannels: [] as NotificationChannel[],
  });

  const [previewData, setPreviewData] = useState<{ [key: string]: string }>({});

  const commonVariables = [
    { name: 'name', type: 'text', description: "Recipient's name" },
    { name: 'first_name', type: 'text', description: "Recipient's first name" },
    { name: 'email', type: 'email', description: "Recipient's email" },
    { name: 'phone', type: 'phone', description: "Recipient's phone number" },
    { name: 'date', type: 'date', description: 'Reminder date' },
    { name: 'time', type: 'text', description: 'Reminder time' },
    { name: 'amount', type: 'number', description: 'Payment amount' },
    { name: 'due_date', type: 'date', description: 'Payment due date' },
    { name: 'company', type: 'text', description: 'Company name' },
    { name: 'appointment_type', type: 'text', description: 'Type of appointment' },
    { name: 'medication', type: 'text', description: 'Medication name' },
    { name: 'dosage', type: 'text', description: 'Medication dosage' },
    { name: 'location', type: 'text', description: 'Meeting location' },
  ];

  const resetForm = () => {
    setFormData({
      name: '',
      title: '',
      message: '',
      reminderType: 'general',
      isPublic: false,
      variables: [],
      defaultChannels: [],
    });
    setSelectedTemplate(null);
    setPreviewData({});
  };

  const handleSubmit = () => {
    if (!formData.name.trim() || !formData.title.trim() || !formData.message.trim()) {
      return;
    }

    const templateData = {
      userId,
      name: formData.name.trim(),
      title: formData.title.trim(),
      message: formData.message.trim(),
      reminderType: formData.reminderType,
      isPublic: formData.isPublic,
      variables: formData.variables,
      defaultChannels: formData.defaultChannels,
      usageCount: 0,
    };

    if (selectedTemplate) {
      // Update existing template (not implemented in store yet)
      // reminderStore.updateTemplate(selectedTemplate.id, templateData);
    } else {
      reminderStore.addTemplate(templateData);
    }

    setTemplates(reminderStore.getTemplates(userId));
    resetForm();
    setShowCreateDialog(false);
  };

  const addVariable = (variableName: string) => {
    const commonVar = commonVariables.find(v => v.name === variableName);
    if (commonVar && !formData.variables.find(v => v.name === variableName)) {
      setFormData(prev => ({
        ...prev,
        variables: [...prev.variables, {
          name: commonVar.name,
          type: commonVar.type as TemplateVariable['type'],
          required: false,
          description: commonVar.description,
        }]
      }));
    }
  };

  const removeVariable = (variableName: string) => {
    setFormData(prev => ({
      ...prev,
      variables: prev.variables.filter(v => v.name !== variableName)
    }));
  };

  const updateVariable = (index: number, updates: Partial<TemplateVariable>) => {
    setFormData(prev => ({
      ...prev,
      variables: prev.variables.map((v, i) => i === index ? { ...v, ...updates } : v)
    }));
  };

  const detectVariablesInText = (text: string): string[] => {
    const matches = text.match(/\{([^}]+)\}/g);
    return matches ? matches.map(match => match.slice(1, -1)) : [];
  };

  const renderPreview = (text: string, data: { [key: string]: string }) => {
    let preview = text;
    Object.entries(data).forEach(([key, value]) => {
      preview = preview.replace(new RegExp(`\\{${key}\\}`, 'g'), value || `{${key}}`);
    });
    return preview;
  };

  const templateExamples = {
    payment: {
      title: 'Payment Reminder - {company}',
      message: 'Hi {name},\n\nThis is a friendly reminder that your payment of ${amount} is due on {due_date}. Please contact us at {phone} if you have any questions.\n\nThank you,\n{company}',
      variables: ['name', 'company', 'amount', 'due_date', 'phone'],
    },
    medical: {
      title: 'Medication Reminder',
      message: 'Hi {name},\n\nThis is your reminder to take your {medication} ({dosage}) at {time}. Stay healthy!\n\nIf you have any questions, please contact your healthcare provider.',
      variables: ['name', 'medication', 'dosage', 'time'],
    },
    appointment: {
      title: 'Appointment Reminder - {appointment_type}',
      message: 'Hi {name},\n\nThis is a reminder of your {appointment_type} appointment on {date} at {time}.\n\nLocation: {location}\n\nPlease arrive 15 minutes early. Call us if you need to reschedule.',
      variables: ['name', 'appointment_type', 'date', 'time', 'location'],
    },
    family: {
      title: 'Family Check-in',
      message: 'Hi {name},\n\nJust wanted to check in and see how you\'re doing! Hope you\'re having a great day.\n\nLove you! ❤️',
      variables: ['name'],
    },
  };

  const loadExample = (type: string) => {
    const example = templateExamples[type as keyof typeof templateExamples];
    if (example) {
      setFormData(prev => ({
        ...prev,
        title: example.title,
        message: example.message,
        variables: example.variables.map(name => ({
          name,
          type: commonVariables.find(v => v.name === name)?.type as TemplateVariable['type'] || 'text',
          required: true,
          description: commonVariables.find(v => v.name === name)?.description || '',
        })),
      }));
    }
  };

  const myTemplates = templates.filter(t => t.userId === userId);
  const publicTemplates = templates.filter(t => t.isPublic && t.userId !== userId);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold">Enhanced Templates</h1>
          <p className="text-gray-600">Create powerful templates with dynamic variables</p>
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
          <DialogContent className="sm:max-w-4xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>Create Enhanced Template</DialogTitle>
            </DialogHeader>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Left Column - Form */}
              <div className="space-y-4">
                <div>
                  <Label htmlFor="name">Template Name *</Label>
                  <Input
                    id="name"
                    value={formData.name}
                    onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                    placeholder="e.g., Professional Payment Reminder"
                  />
                </div>

                <div>
                  <Label htmlFor="reminderType">Template Type</Label>
                  <Select
                    value={formData.reminderType}
                    onValueChange={(value: ReminderTemplate['reminderType']) => {
                      setFormData(prev => ({ ...prev, reminderType: value }));
                      if (value !== 'general') {
                        loadExample(value);
                      }
                    }}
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
                  <Label htmlFor="title">Reminder Title *</Label>
                  <Input
                    id="title"
                    value={formData.title}
                    onChange={(e) => setFormData(prev => ({ ...prev, title: e.target.value }))}
                    placeholder="Use {variables} for dynamic content"
                  />
                </div>

                <div>
                  <Label htmlFor="message">Message Template *</Label>
                  <Textarea
                    id="message"
                    value={formData.message}
                    onChange={(e) => setFormData(prev => ({ ...prev, message: e.target.value }))}
                    placeholder="Write your message using {variable_name} placeholders..."
                    rows={6}
                  />
                  <div className="text-xs text-gray-500 mt-1">
                    Detected variables: {detectVariablesInText(formData.title + ' ' + formData.message).join(', ') || 'None'}
                  </div>
                </div>

                {/* Quick Variables */}
                <div>
                  <Label>Quick Add Variables</Label>
                  <div className="flex flex-wrap gap-2 mt-2">
                    {commonVariables.slice(0, 8).map((variable) => (
                      <Button
                        key={variable.name}
                        variant="outline"
                        size="sm"
                        onClick={() => addVariable(variable.name)}
                        disabled={formData.variables.find(v => v.name === variable.name) !== undefined}
                      >
                        +{variable.name}
                      </Button>
                    ))}
                  </div>
                </div>

                {/* Template Variables */}
                <div className="space-y-3">
                  <Label>Template Variables ({formData.variables.length})</Label>
                  {formData.variables.map((variable, index) => (
                    <div key={index} className="p-3 border rounded-lg space-y-2">
                      <div className="flex items-center justify-between">
                        <Badge variant="outline">{variable.name}</Badge>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => removeVariable(variable.name)}
                          className="text-red-600 hover:text-red-700"
                        >
                          Remove
                        </Button>
                      </div>
                      <div className="grid grid-cols-2 gap-2">
                        <div>
                          <Label className="text-xs">Type</Label>
                          <Select
                            value={variable.type}
                            onValueChange={(value: TemplateVariable['type']) =>
                              updateVariable(index, { type: value })
                            }
                          >
                            <SelectTrigger className="h-8">
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="text">Text</SelectItem>
                              <SelectItem value="number">Number</SelectItem>
                              <SelectItem value="date">Date</SelectItem>
                              <SelectItem value="email">Email</SelectItem>
                              <SelectItem value="phone">Phone</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                        <div className="flex items-center space-x-2">
                          <Switch
                            checked={variable.required}
                            onCheckedChange={(checked) => updateVariable(index, { required: checked })}
                          />
                          <Label className="text-xs">Required</Label>
                        </div>
                      </div>
                      <Input
                        placeholder="Default value (optional)"
                        value={variable.defaultValue || ''}
                        onChange={(e) => updateVariable(index, { defaultValue: e.target.value })}
                        className="h-8"
                      />
                    </div>
                  ))}
                </div>

                {/* Notification Channels */}
                <div>
                  <Label>Default Notification Channels</Label>
                  <div className="mt-2">
                    <NotificationChannels
                      channels={formData.defaultChannels}
                      onChange={(channels) => setFormData(prev => ({ ...prev, defaultChannels: channels }))}
                      subscriptionTier={subscriptionTier}
                    />
                  </div>
                </div>

                <div className="flex items-center space-x-2">
                  <Switch
                    checked={formData.isPublic}
                    onCheckedChange={(checked) => setFormData(prev => ({ ...prev, isPublic: checked }))}
                  />
                  <Label>Make this template public</Label>
                </div>
              </div>

              {/* Right Column - Preview */}
              <div className="space-y-4">
                <div>
                  <Label>Live Preview</Label>
                  <div className="space-y-3">
                    {formData.variables.map((variable) => (
                      <div key={variable.name}>
                        <Label className="text-xs">{variable.name} {variable.required && '*'}</Label>
                        <Input
                          placeholder={`Enter ${variable.name}`}
                          value={previewData[variable.name] || variable.defaultValue || ''}
                          onChange={(e) => setPreviewData(prev => ({
                            ...prev,
                            [variable.name]: e.target.value
                          }))}
                          className="h-8"
                        />
                      </div>
                    ))}
                  </div>
                </div>

                <div className="p-4 bg-gray-50 rounded-lg">
                  <Label className="text-sm font-medium">Preview Output:</Label>
                  <div className="mt-2 space-y-2">
                    <div>
                      <div className="text-xs text-gray-500">Title:</div>
                      <div className="font-medium">{renderPreview(formData.title, previewData)}</div>
                    </div>
                    <div>
                      <div className="text-xs text-gray-500">Message:</div>
                      <div className="whitespace-pre-wrap text-sm">{renderPreview(formData.message, previewData)}</div>
                    </div>
                  </div>
                </div>

                {/* Quick Examples */}
                <div>
                  <Label>Quick Examples</Label>
                  <div className="space-y-2 mt-2">
                    {Object.entries(templateExamples).map(([type, example]) => (
                      <Button
                        key={type}
                        variant="outline"
                        size="sm"
                        onClick={() => loadExample(type)}
                        className="w-full justify-start"
                      >
                        Load {type} example
                      </Button>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            <div className="flex gap-2 mt-6">
              <Button
                onClick={handleSubmit}
                disabled={!formData.name.trim() || !formData.title.trim() || !formData.message.trim()}
                className="flex-1"
              >
                {selectedTemplate ? 'Update' : 'Create'} Template
              </Button>
              <Button variant="outline" onClick={() => setShowCreateDialog(false)}>
                Cancel
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {/* Template Cards */}
      <div className="space-y-6">
        {/* My Templates */}
        <div>
          <h2 className="text-xl font-semibold mb-4">My Templates ({myTemplates.length})</h2>
          {myTemplates.length === 0 ? (
            <Card>
              <CardContent className="py-8 text-center">
                <div className="text-4xl mb-4">📝</div>
                <h3 className="text-lg font-medium mb-2">No templates yet</h3>
                <p className="text-gray-600 mb-4">Create your first enhanced template with dynamic variables</p>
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
                      <CardTitle className="text-lg">{template.name}</CardTitle>
                      <div className="flex gap-1">
                        {template.isPublic && (
                          <Badge variant="secondary">Public</Badge>
                        )}
                        <Badge variant="outline">{template.variables.length} vars</Badge>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <div>
                      <div className="text-sm font-medium text-gray-700">Title:</div>
                      <div className="text-sm">{template.title}</div>
                    </div>
                    <div>
                      <div className="text-sm font-medium text-gray-700">Variables:</div>
                      <div className="flex flex-wrap gap-1">
                        {template.variables.map((variable) => (
                          <Badge key={variable.name} variant="outline" className="text-xs">
                            {variable.name}
                          </Badge>
                        ))}
                      </div>
                    </div>
                    <div>
                      <div className="text-sm font-medium text-gray-700">Preview:</div>
                      <div className="text-sm text-gray-600 line-clamp-2">{template.message}</div>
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
                    <CardTitle className="text-lg">{template.name}</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <div>
                      <div className="text-sm font-medium text-gray-700">Variables:</div>
                      <div className="flex flex-wrap gap-1">
                        {template.variables.map((variable) => (
                          <Badge key={variable.name} variant="outline" className="text-xs">
                            {variable.name}
                          </Badge>
                        ))}
                      </div>
                    </div>
                    <div>
                      <div className="text-sm font-medium text-gray-700">Preview:</div>
                      <div className="text-sm text-gray-600 line-clamp-2">{template.message}</div>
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
    </div>
  );
}
