'use client';

import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { NotificationChannel } from '@/lib/types';

interface NotificationChannelsProps {
  channels: NotificationChannel[];
  onChange: (channels: NotificationChannel[]) => void;
  subscriptionTier: 'free' | 'pro' | 'business';
}

export function NotificationChannels({ channels, onChange, subscriptionTier }: NotificationChannelsProps) {
  const [expandedChannel, setExpandedChannel] = useState<string | null>(null);

  const channelConfigs = {
    email: {
      name: 'Email',
      icon: '📧',
      description: 'Send reminders via email',
      cost: '$0.001 per email',
      available: true,
    },
    sms: {
      name: 'SMS',
      icon: '📱',
      description: 'Send text message reminders',
      cost: '$0.05 per SMS',
      available: subscriptionTier !== 'free',
    },
    whatsapp: {
      name: 'WhatsApp',
      icon: '💬',
      description: 'Send WhatsApp messages',
      cost: '$0.02 per message',
      available: subscriptionTier !== 'free',
    },
    voice: {
      name: 'Voice Call',
      icon: '📞',
      description: 'Automated voice call reminders',
      cost: '$0.15 per minute',
      available: subscriptionTier === 'business',
    },
    push: {
      name: 'Push Notification',
      icon: '🔔',
      description: 'Mobile app push notifications',
      cost: 'Free',
      available: true,
    },
  };

  const updateChannel = (type: NotificationChannel['type'], updates: Partial<NotificationChannel>) => {
    const existingIndex = channels.findIndex(c => c.type === type);
    const newChannels = [...channels];

    if (existingIndex >= 0) {
      newChannels[existingIndex] = { ...newChannels[existingIndex], ...updates };
    } else {
      newChannels.push({
        type,
        enabled: false,
        ...updates,
      });
    }

    onChange(newChannels);
  };

  const getChannel = (type: NotificationChannel['type']): NotificationChannel => {
    return channels.find(c => c.type === type) || { type, enabled: false };
  };

  const getEstimatedCost = () => {
    const costs = {
      email: 0.001,
      sms: 0.05,
      whatsapp: 0.02,
      voice: 0.15,
      push: 0,
    };

    const enabledChannels = channels.filter(c => c.enabled);
    const totalCost = enabledChannels.reduce((sum, channel) => {
      return sum + (costs[channel.type] || 0);
    }, 0);

    return totalCost;
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold">Notification Channels</h3>
        <Badge variant="outline" className="text-sm">
          Est. Cost: ${getEstimatedCost().toFixed(3)} per recipient
        </Badge>
      </div>

      <div className="grid gap-4">
        {(Object.keys(channelConfigs) as Array<keyof typeof channelConfigs>).map((type) => {
          const config = channelConfigs[type];
          const channel = getChannel(type);
          const isExpanded = expandedChannel === type;

          return (
            <Card key={type} className={`transition-all ${!config.available ? 'opacity-50' : ''}`}>
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <span className="text-2xl">{config.icon}</span>
                    <div>
                      <div className="flex items-center gap-2">
                        <Label className="font-medium">{config.name}</Label>
                        {!config.available && (
                          <Badge variant="outline" className="text-xs">
                            {subscriptionTier === 'free' ? 'Pro+' : 'Business'}
                          </Badge>
                        )}
                      </div>
                      <p className="text-sm text-gray-600">{config.description}</p>
                      <p className="text-xs text-gray-500">{config.cost}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Switch
                      checked={channel.enabled}
                      onCheckedChange={(enabled) => updateChannel(type, { enabled })}
                      disabled={!config.available}
                    />
                    {channel.enabled && (
                      <button
                        onClick={() => setExpandedChannel(isExpanded ? null : type)}
                        className="text-gray-400 hover:text-gray-600"
                      >
                        <svg className={`w-4 h-4 transition-transform ${isExpanded ? 'rotate-180' : ''}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                        </svg>
                      </button>
                    )}
                  </div>
                </div>

                {/* Channel-specific settings */}
                {channel.enabled && isExpanded && (
                  <div className="mt-4 pt-4 border-t space-y-4">
                    {type === 'voice' && (
                      <>
                        <div>
                          <Label htmlFor={`${type}-language`}>Voice Language</Label>
                          <Select
                            value={channel.settings?.voiceLanguage || 'en-US'}
                            onValueChange={(value) => updateChannel(type, {
                              settings: { ...channel.settings, voiceLanguage: value }
                            })}
                          >
                            <SelectTrigger>
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="en-US">English (US)</SelectItem>
                              <SelectItem value="en-GB">English (UK)</SelectItem>
                              <SelectItem value="es-ES">Spanish</SelectItem>
                              <SelectItem value="fr-FR">French</SelectItem>
                              <SelectItem value="de-DE">German</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                        <div>
                          <Label htmlFor={`${type}-gender`}>Voice Gender</Label>
                          <Select
                            value={channel.settings?.voiceGender || 'female'}
                            onValueChange={(value: 'male' | 'female') => updateChannel(type, {
                              settings: { ...channel.settings, voiceGender: value }
                            })}
                          >
                            <SelectTrigger>
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="female">Female</SelectItem>
                              <SelectItem value="male">Male</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                      </>
                    )}

                    {(type === 'sms' || type === 'whatsapp' || type === 'voice') && (
                      <div>
                        <Label htmlFor={`${type}-message`}>Custom Message (Optional)</Label>
                        <Textarea
                          id={`${type}-message`}
                          placeholder={`Custom ${config.name.toLowerCase()} message template...`}
                          value={channel.settings?.customMessage || ''}
                          onChange={(e) => updateChannel(type, {
                            settings: { ...channel.settings, customMessage: e.target.value }
                          })}
                          rows={3}
                        />
                        <p className="text-xs text-gray-500 mt-1">
                          Leave empty to use the default reminder message
                        </p>
                      </div>
                    )}

                    {type === 'email' && (
                      <div className="space-y-2">
                        <p className="text-sm text-gray-600">Email notifications are sent from our secure servers with professional formatting.</p>
                        <div className="text-xs text-gray-500">
                          <p>• HTML formatting supported</p>
                          <p>• Automatic unsubscribe links included</p>
                          <p>• Delivery tracking enabled</p>
                        </div>
                      </div>
                    )}

                    {type === 'push' && (
                      <div className="text-sm text-gray-600">
                        <p>Push notifications require the mobile app to be installed and permissions granted.</p>
                      </div>
                    )}
                  </div>
                )}
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Channel Limitations */}
      {subscriptionTier === 'free' && (
        <Card className="border-orange-200 bg-orange-50">
          <CardContent className="p-4">
            <div className="flex items-center gap-2 mb-2">
              <span className="text-orange-600">⚠️</span>
              <h4 className="font-medium text-orange-800">Free Plan Limitations</h4>
            </div>
            <p className="text-sm text-orange-700 mb-3">
              Upgrade to Pro or Business plan to unlock SMS, WhatsApp, and Voice call notifications.
            </p>
            <div className="text-xs text-orange-600">
              <p>• Free: Email and Push notifications only</p>
              <p>• Pro: All channels except Voice calls</p>
              <p>• Business: All channels including Voice calls</p>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Usage Tips */}
      <Card className="border-blue-200 bg-blue-50">
        <CardContent className="p-4">
          <div className="flex items-center gap-2 mb-2">
            <span className="text-blue-600">💡</span>
            <h4 className="font-medium text-blue-800">Optimization Tips</h4>
          </div>
          <div className="text-sm text-blue-700 space-y-1">
            <p>• Email: Best for detailed reminders and confirmations</p>
            <p>• SMS: High open rates, perfect for urgent reminders</p>
            <p>• WhatsApp: Great for international recipients</p>
            <p>• Voice: Most effective for elderly or visually impaired contacts</p>
            <p>• Push: Instant delivery for app users</p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
