'use client';

import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Switch } from '@/components/ui/switch';
import { SubscriptionPlan, User } from '@/lib/types';

interface PricingPlansProps {
  currentUser: User;
  onSubscribe: (planId: string, interval: 'month' | 'year') => void;
}

export function PricingPlans({ currentUser, onSubscribe }: PricingPlansProps) {
  const [billingInterval, setBillingInterval] = useState<'month' | 'year'>('month');

  const plans: SubscriptionPlan[] = [
    {
      id: 'free',
      name: 'Free',
      price: 0,
      interval: 'month',
      stripePriceId: '',
      features: [
        { name: 'Up to 10 contacts', included: true },
        { name: 'Up to 20 reminders per month', included: true },
        { name: 'Email notifications', included: true },
        { name: 'Push notifications', included: true },
        { name: 'Basic templates', included: true },
        { name: 'Community support', included: true },
        { name: 'SMS notifications', included: false },
        { name: 'WhatsApp messaging', included: false },
        { name: 'Voice calls', included: false },
        { name: 'Advanced analytics', included: false },
        { name: 'Contact groups', included: false },
        { name: 'Calendar integration', included: false },
      ],
      limits: {
        contacts: 10,
        remindersPerMonth: 20,
        notificationChannels: ['email', 'push'],
        templates: 3,
        analytics: false,
        apiAccess: false,
        support: 'community',
      },
    },
    {
      id: 'pro',
      name: 'Pro',
      price: billingInterval === 'month' ? 9.99 : 99.99,
      interval: billingInterval,
      stripePriceId: billingInterval === 'month' ? 'price_pro_monthly' : 'price_pro_yearly',
      features: [
        { name: 'Unlimited contacts', included: true },
        { name: 'Unlimited reminders', included: true },
        { name: 'All notification channels', included: true },
        { name: 'SMS notifications', included: true },
        { name: 'WhatsApp messaging', included: true },
        { name: 'Advanced analytics', included: true },
        { name: 'Custom templates', included: true },
        { name: 'Contact groups', included: true },
        { name: 'Calendar integration', included: true },
        { name: 'Priority support', included: true },
        { name: 'Voice calls', included: false },
        { name: 'API access', included: false },
      ],
      limits: {
        contacts: -1,
        remindersPerMonth: -1,
        notificationChannels: ['email', 'sms', 'whatsapp', 'push'],
        templates: -1,
        analytics: true,
        apiAccess: false,
        support: 'email',
      },
    },
    {
      id: 'business',
      name: 'Business',
      price: billingInterval === 'month' ? 29.99 : 299.99,
      interval: billingInterval,
      stripePriceId: billingInterval === 'month' ? 'price_business_monthly' : 'price_business_yearly',
      features: [
        { name: 'Everything in Pro', included: true },
        { name: 'Voice call notifications', included: true },
        { name: 'API access', included: true },
        { name: 'Custom branding', included: true },
        { name: 'Multi-user accounts', included: true },
        { name: 'Advanced scheduling', included: true },
        { name: 'Webhook integrations', included: true },
        { name: 'Dedicated support', included: true },
        { name: 'SLA guarantee', included: true },
        { name: 'On-premise deployment', included: true },
      ],
      limits: {
        contacts: -1,
        remindersPerMonth: -1,
        notificationChannels: ['email', 'sms', 'whatsapp', 'voice', 'push'],
        templates: -1,
        analytics: true,
        apiAccess: true,
        support: 'priority',
      },
    },
  ];

  const isCurrentPlan = (planId: string) => {
    return currentUser.subscriptionTier === planId;
  };

  const getButtonText = (plan: SubscriptionPlan) => {
    if (isCurrentPlan(plan.id)) {
      return 'Current Plan';
    }
    if (plan.id === 'free') {
      return 'Get Started';
    }
    return `Upgrade to ${plan.name}`;
  };

  const getButtonVariant = (plan: SubscriptionPlan) => {
    if (isCurrentPlan(plan.id)) {
      return 'outline' as const;
    }
    if (plan.id === 'pro') {
      return 'default' as const;
    }
    return 'outline' as const;
  };

  const formatPrice = (price: number, interval: 'month' | 'year') => {
    if (price === 0) return 'Free';
    const displayPrice = interval === 'year' ? price / 12 : price;
    return `$${displayPrice.toFixed(2)}`;
  };

  const getYearlySavings = (monthlyPrice: number) => {
    const yearlyPrice = monthlyPrice * 10; // 2 months free
    const savings = (monthlyPrice * 12 - yearlyPrice) / (monthlyPrice * 12) * 100;
    return Math.round(savings);
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="text-center space-y-4">
        <h1 className="text-4xl font-bold">Choose Your Plan</h1>
        <p className="text-xl text-gray-600 max-w-2xl mx-auto">
          Start free and upgrade as you grow. All plans include our core features.
        </p>

        {/* Billing Toggle */}
        <div className="flex items-center justify-center gap-4">
          <span className={`text-sm ${billingInterval === 'month' ? 'font-medium' : 'text-gray-500'}`}>
            Monthly
          </span>
          <Switch
            checked={billingInterval === 'year'}
            onCheckedChange={(checked) => setBillingInterval(checked ? 'year' : 'month')}
          />
          <span className={`text-sm ${billingInterval === 'year' ? 'font-medium' : 'text-gray-500'}`}>
            Yearly
          </span>
          {billingInterval === 'year' && (
            <Badge className="ml-2 bg-green-100 text-green-800">
              Save {getYearlySavings(9.99)}%
            </Badge>
          )}
        </div>
      </div>

      {/* Usage Warning for Free Users */}
      {currentUser.subscriptionTier === 'free' && (
        <Card className="border-orange-200 bg-orange-50">
          <CardContent className="p-4">
            <div className="flex items-center gap-2 mb-2">
              <span className="text-orange-600">⚠️</span>
              <h3 className="font-medium text-orange-800">Usage Limit Notice</h3>
            </div>
            <p className="text-sm text-orange-700">
              You're currently on the Free plan with {currentUser.notificationCredits} notification credits remaining.
              Upgrade to Pro for unlimited notifications and advanced features.
            </p>
          </CardContent>
        </Card>
      )}

      {/* Pricing Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-6xl mx-auto">
        {plans.map((plan) => {
          const isPopular = plan.id === 'pro';
          const isCurrent = isCurrentPlan(plan.id);

          return (
            <Card
              key={plan.id}
              className={`relative ${isPopular ? 'border-blue-500 shadow-lg scale-105' : ''} ${
                isCurrent ? 'border-green-500' : ''
              }`}
            >
              {isPopular && (
                <div className="absolute -top-3 left-1/2 transform -translate-x-1/2">
                  <Badge className="bg-blue-500 text-white px-3 py-1">
                    Most Popular
                  </Badge>
                </div>
              )}

              {isCurrent && (
                <div className="absolute -top-3 right-3">
                  <Badge className="bg-green-500 text-white px-3 py-1">
                    Current
                  </Badge>
                </div>
              )}

              <CardHeader className="text-center pb-4">
                <CardTitle className="text-2xl">{plan.name}</CardTitle>
                <div className="space-y-2">
                  <div className="text-4xl font-bold">
                    {formatPrice(plan.price, plan.interval)}
                    {plan.price > 0 && (
                      <span className="text-lg font-normal text-gray-500">
                        /{billingInterval === 'year' ? 'mo' : 'month'}
                      </span>
                    )}
                  </div>
                  {plan.price > 0 && billingInterval === 'year' && (
                    <p className="text-sm text-gray-500">
                      Billed annually (${plan.price}/year)
                    </p>
                  )}
                </div>
              </CardHeader>

              <CardContent className="space-y-6">
                {/* Features List */}
                <div className="space-y-3">
                  {plan.features.map((feature, index) => (
                    <div key={index} className="flex items-center gap-3">
                      <div className={`w-5 h-5 rounded-full flex items-center justify-center ${
                        feature.included
                          ? 'bg-green-100 text-green-600'
                          : 'bg-gray-100 text-gray-400'
                      }`}>
                        {feature.included ? '✓' : '✕'}
                      </div>
                      <span className={`text-sm ${
                        feature.included ? 'text-gray-900' : 'text-gray-400'
                      }`}>
                        {feature.name}
                        {feature.limit && feature.limit > 0 && ` (${feature.limit})`}
                      </span>
                    </div>
                  ))}
                </div>

                {/* Action Button */}
                <Button
                  className={`w-full ${isPopular ? 'bg-blue-600 hover:bg-blue-700' : ''}`}
                  variant={getButtonVariant(plan)}
                  onClick={() => !isCurrent && onSubscribe(plan.id, billingInterval)}
                  disabled={isCurrent}
                >
                  {getButtonText(plan)}
                </Button>

                {/* Usage Limits */}
                {plan.id !== 'free' && (
                  <div className="text-xs text-gray-500 space-y-1 pt-2 border-t">
                    <p><strong>Notification costs:</strong></p>
                    <p>• Email: $0.001 each</p>
                    {plan.limits.notificationChannels.includes('sms') && (
                      <p>• SMS: $0.05 each</p>
                    )}
                    {plan.limits.notificationChannels.includes('whatsapp') && (
                      <p>• WhatsApp: $0.02 each</p>
                    )}
                    {plan.limits.notificationChannels.includes('voice') && (
                      <p>• Voice: $0.15/minute</p>
                    )}
                  </div>
                )}
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* FAQ Section */}
      <div className="max-w-3xl mx-auto space-y-6">
        <h2 className="text-2xl font-bold text-center">Frequently Asked Questions</h2>

        <div className="grid gap-4">
          <Card>
            <CardContent className="p-4">
              <h3 className="font-medium mb-2">Can I cancel anytime?</h3>
              <p className="text-sm text-gray-600">
                Yes, you can cancel your subscription at any time. Your plan will remain active until the end of your billing period.
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-4">
              <h3 className="font-medium mb-2">How do notification costs work?</h3>
              <p className="text-sm text-gray-600">
                Paid plans include pay-per-use pricing for notifications. You're only charged for what you send,
                with transparent pricing: emails at $0.001, SMS at $0.05, WhatsApp at $0.02, and voice calls at $0.15/minute.
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-4">
              <h3 className="font-medium mb-2">What's included in the free plan?</h3>
              <p className="text-sm text-gray-600">
                The free plan includes up to 10 contacts, 20 reminders per month, email and push notifications,
                basic templates, and community support.
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-4">
              <h3 className="font-medium mb-2">Do you offer enterprise plans?</h3>
              <p className="text-sm text-gray-600">
                Yes! Our Business plan includes enterprise features, and we offer custom solutions for larger organizations.
                Contact us for volume pricing and custom integrations.
              </p>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Trust Indicators */}
      <div className="text-center space-y-4 border-t pt-8">
        <div className="flex justify-center items-center gap-8 opacity-60">
          <div className="text-sm">🔒 Secure payments</div>
          <div className="text-sm">💳 All major cards accepted</div>
          <div className="text-sm">🔄 Easy cancellation</div>
        </div>
        <p className="text-xs text-gray-500">
          Your data is encrypted and secure. We never store your payment information.
        </p>
      </div>
    </div>
  );
}
