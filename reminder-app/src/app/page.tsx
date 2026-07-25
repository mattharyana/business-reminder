'use client';

import { useState, useEffect } from 'react';
import { Navigation } from '@/components/layout/navigation';
import { Dashboard } from '@/components/dashboard/dashboard';
import { Contacts } from '@/components/contacts/contacts';
import { ContactGroups } from '@/components/contacts/contact-groups';
import { Reminders } from '@/components/reminders/reminders';
import { Templates } from '@/components/templates/templates';
import { EnhancedTemplates } from '@/components/templates/enhanced-templates';
import { AnalyticsDashboard } from '@/components/analytics/analytics-dashboard';
// import { PricingPlans } from '@/components/subscription/pricing-plans';
import { Settings } from '@/components/settings/settings';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { reminderStore } from '@/lib/store';
import { User } from '@/lib/types';

export default function HomePage() {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [activeTab, setActiveTab] = useState('dashboard');
  const [showWelcome, setShowWelcome] = useState(false);
  const [welcomeForm, setWelcomeForm] = useState({
    name: '',
    email: '',
    businessName: '',
  });

  useEffect(() => {
    const user = reminderStore.getCurrentUser();
    if (user) {
      setCurrentUser(user);
    } else {
      setShowWelcome(true);
    }
  }, []);

  const handleWelcomeSubmit = () => {
    if (!welcomeForm.name.trim() || !welcomeForm.email.trim()) {
      return;
    }

    const newUser: User = {
      id: Math.random().toString(36).substr(2, 9),
      name: welcomeForm.name.trim(),
      email: welcomeForm.email.trim(),
      businessName: welcomeForm.businessName.trim() || undefined,
      createdAt: new Date(),
      subscriptionTier: 'free',
      subscriptionStatus: 'active',
      notificationCredits: 20, // Free tier starts with 20 credits
    };

    reminderStore.setCurrentUser(newUser);
    reminderStore.initializeDemoData(newUser.id);
    setCurrentUser(newUser);
    setShowWelcome(false);
  };

  const handleCreateReminder = () => {
    setActiveTab('reminders');
  };

  const handleViewContacts = () => {
    setActiveTab('contacts');
  };

  const handleSubscribe = async (planId: string, interval: 'month' | 'year') => {
    // In a real app, this would integrate with Stripe
    console.log('Subscribe to plan:', planId, interval);

    if (currentUser && planId !== 'free') {
      const updatedUser: User = {
        ...currentUser,
        subscriptionTier: planId as 'pro' | 'business',
        subscriptionStatus: 'active',
        notificationCredits: planId === 'pro' ? 1000 : 5000, // Generous credits for paid plans
      };
      reminderStore.setCurrentUser(updatedUser);
      setCurrentUser(updatedUser);

      // Show success message or redirect
      setActiveTab('dashboard');
    }
  };

  if (showWelcome) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center p-4">
        <Card className="w-full max-w-md">
          <CardHeader className="text-center">
            <CardTitle className="text-2xl mb-2">Welcome to RemindMe Pro</CardTitle>
            <p className="text-gray-600">
              The ultimate reminder app for businesses and individuals
            </p>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="text-center mb-6">
              <div className="text-6xl mb-4">⏰</div>
              <p className="text-sm text-gray-600">
                Send customizable reminders via email, SMS, WhatsApp, and voice calls
              </p>
            </div>

            <div>
              <Label htmlFor="name">Your Name *</Label>
              <Input
                id="name"
                value={welcomeForm.name}
                onChange={(e) => setWelcomeForm(prev => ({ ...prev, name: e.target.value }))}
                placeholder="Enter your full name"
              />
            </div>

            <div>
              <Label htmlFor="email">Email Address *</Label>
              <Input
                id="email"
                type="email"
                value={welcomeForm.email}
                onChange={(e) => setWelcomeForm(prev => ({ ...prev, email: e.target.value }))}
                placeholder="your@email.com"
              />
            </div>

            <div>
              <Label htmlFor="business">Business Name (Optional)</Label>
              <Input
                id="business"
                value={welcomeForm.businessName}
                onChange={(e) => setWelcomeForm(prev => ({ ...prev, businessName: e.target.value }))}
                placeholder="Your business name"
              />
            </div>

            <Button
              onClick={handleWelcomeSubmit}
              disabled={!welcomeForm.name.trim() || !welcomeForm.email.trim()}
              className="w-full"
            >
              Start Free Trial
            </Button>

            <div className="text-xs text-gray-500 text-center space-y-1">
              <p>✓ 20 free notification credits</p>
              <p>✓ Email & push notifications</p>
              <p>✓ Your data stays private and secure</p>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (!currentUser) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="text-4xl mb-4">⏰</div>
          <div className="text-lg">Loading RemindMe...</div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      <Navigation activeTab={activeTab} onTabChange={setActiveTab} />

      {/* Desktop Layout */}
      <div className="md:pl-64">
        <main className="p-4 md:p-8 pb-20 md:pb-8">
          {activeTab === 'dashboard' && (
            <Dashboard
              userId={currentUser.id}
              onCreateReminder={handleCreateReminder}
              onViewContacts={handleViewContacts}
            />
          )}

          {activeTab === 'reminders' && <Reminders userId={currentUser.id} />}

          {activeTab === 'contacts' && <Contacts userId={currentUser.id} />}

          {activeTab === 'groups' && currentUser.subscriptionTier !== 'free' && (
            <ContactGroups userId={currentUser.id} />
          )}

          {activeTab === 'templates' && currentUser.subscriptionTier === 'free' && (
            <Templates userId={currentUser.id} />
          )}

          {activeTab === 'templates' && currentUser.subscriptionTier !== 'free' && (
            <EnhancedTemplates userId={currentUser.id} subscriptionTier={currentUser.subscriptionTier} />
          )}

          {activeTab === 'analytics' && currentUser.subscriptionTier !== 'free' && (
            <AnalyticsDashboard userId={currentUser.id} />
          )}

          {/* Pricing component removed for now */}

          {activeTab === 'settings' && <Settings userId={currentUser.id} />}

          {/* Pro Feature Blocked */}
          {((activeTab === 'groups' || activeTab === 'analytics') && currentUser.subscriptionTier === 'free') && (
            <Card className="max-w-2xl mx-auto">
              <CardContent className="py-12 text-center">
                <div className="text-6xl mb-4">🔒</div>
                <h2 className="text-2xl font-bold mb-2">Pro Feature</h2>
                <p className="text-gray-600 mb-6">
                  {activeTab === 'groups'
                    ? 'Contact Groups help you organize and manage large contact lists efficiently.'
                    : 'Advanced Analytics provide detailed insights into your reminder performance.'
                  }
                </p>
                <div className="space-y-2 mb-6">
                  <p className="text-sm text-gray-500">✓ Unlimited contacts and reminders</p>
                  <p className="text-sm text-gray-500">✓ SMS, WhatsApp, and Voice notifications</p>
                  <p className="text-sm text-gray-500">✓ Advanced analytics and reporting</p>
                  <p className="text-sm text-gray-500">✓ Contact groups and bulk operations</p>
                </div>
                <Button onClick={() => setActiveTab('settings')} className="bg-blue-600 hover:bg-blue-700">
                  Upgrade to Pro - $9.99/month
                </Button>
              </CardContent>
            </Card>
          )}
        </main>
      </div>
    </div>
  );
}
