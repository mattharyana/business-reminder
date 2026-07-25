'use client';

import { useState } from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Sheet, SheetContent, SheetTrigger } from '@/components/ui/sheet';
import { reminderStore } from '@/lib/store';

interface NavigationProps {
  activeTab: string;
  onTabChange: (tab: string) => void;
}

const navigationItems = [
  { id: 'dashboard', label: 'Dashboard', icon: '📊' },
  { id: 'reminders', label: 'Reminders', icon: '⏰' },
  { id: 'contacts', label: 'Contacts', icon: '👥' },
  { id: 'groups', label: 'Groups', icon: '👥', pro: true },
  { id: 'templates', label: 'Templates', icon: '📝' },
  { id: 'analytics', label: 'Analytics', icon: '📈', pro: true },
  // { id: 'pricing', label: 'Pricing', icon: '💎' },
  { id: 'settings', label: 'Settings', icon: '⚙️' },
];

export function Navigation({ activeTab, onTabChange }: NavigationProps) {
  const [isOpen, setIsOpen] = useState(false);
  const currentUser = reminderStore.getCurrentUser();
  const upcomingCount = currentUser ? reminderStore.getUpcomingReminders(currentUser.id, 1).length : 0;

  const NavItems = () => (
    <div className="space-y-2">
      {navigationItems.map((item) => {
        const isProFeature = item.pro && currentUser?.subscriptionTier === 'free';

        return (
          <Button
            key={item.id}
            variant={activeTab === item.id ? 'default' : 'ghost'}
            className={`w-full justify-start gap-3 h-12 ${isProFeature ? 'opacity-60' : ''}`}
            onClick={() => {
              onTabChange(item.id);
              setIsOpen(false);
            }}
            disabled={isProFeature}
          >
            <span className="text-lg">{item.icon}</span>
            <span>{item.label}</span>
            {item.pro && currentUser?.subscriptionTier === 'free' && (
              <Badge variant="outline" className="ml-auto text-xs">
                Pro
              </Badge>
            )}
            {item.id === 'reminders' && upcomingCount > 0 && (
              <Badge variant="destructive" className="ml-auto">
                {upcomingCount}
              </Badge>
            )}
          </Button>
        );
      })}
    </div>
  );

  return (
    <>
      {/* Mobile Navigation */}
      <div className="md:hidden">
        <div className="flex items-center justify-between p-4 border-b">
          <div>
            <h1 className="text-xl font-bold">RemindMe</h1>
            {currentUser && (
              <div className="flex items-center gap-2">
                <Badge variant={currentUser.subscriptionTier === 'free' ? 'outline' : 'default'}>
                  {currentUser.subscriptionTier.charAt(0).toUpperCase() + currentUser.subscriptionTier.slice(1)}
                </Badge>
                {currentUser.subscriptionTier === 'free' && (
                  <span className="text-xs text-gray-500">
                    {currentUser.notificationCredits} credits left
                  </span>
                )}
              </div>
            )}
          </div>
          <Sheet open={isOpen} onOpenChange={setIsOpen}>
            <SheetTrigger asChild>
              <Button variant="outline" size="icon">
                <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                </svg>
              </Button>
            </SheetTrigger>
            <SheetContent side="left" className="w-64">
              <div className="py-4">
                <h2 className="text-lg font-semibold mb-4">Navigation</h2>
                <NavItems />
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </div>

      {/* Desktop Sidebar */}
      <div className="hidden md:flex md:w-64 md:flex-col md:fixed md:inset-y-0">
        <div className="flex flex-col flex-grow pt-5 bg-gray-50 dark:bg-gray-900 border-r">
          <div className="flex items-center flex-shrink-0 px-4">
            <h1 className="text-2xl font-bold">RemindMe</h1>
          </div>

          {/* Subscription Badge */}
          {currentUser && (
            <div className="px-4 mt-4">
              <div className="p-3 bg-white dark:bg-gray-800 rounded-lg border">
                <div className="flex items-center justify-between mb-2">
                  <Badge variant={currentUser.subscriptionTier === 'free' ? 'outline' : 'default'}>
                    {currentUser.subscriptionTier.charAt(0).toUpperCase() + currentUser.subscriptionTier.slice(1)}
                  </Badge>
                  {currentUser.subscriptionTier === 'free' && (
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => onTabChange('settings')}
                      className="text-xs h-6"
                    >
                      Upgrade
                    </Button>
                  )}
                </div>
                {currentUser.subscriptionTier === 'free' && (
                  <div className="text-xs text-gray-600">
                    {currentUser.notificationCredits} notification credits remaining
                  </div>
                )}
              </div>
            </div>
          )}

          <div className="mt-6 flex-grow flex flex-col px-4">
            <NavItems />
          </div>

          {currentUser && (
            <div className="flex-shrink-0 p-4 border-t">
              <div className="flex items-center space-x-3">
                <div className="w-8 h-8 bg-blue-500 rounded-full flex items-center justify-center text-white text-sm font-medium">
                  {currentUser.name.charAt(0).toUpperCase()}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium truncate">{currentUser.name}</p>
                  <p className="text-xs text-gray-500 truncate">{currentUser.email}</p>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Mobile Bottom Navigation */}
      <div className="md:hidden fixed bottom-0 left-0 right-0 bg-white dark:bg-gray-900 border-t z-50">
        <div className="flex items-center justify-around py-2">
          {navigationItems.slice(0, 5).map((item) => {
            const isProFeature = item.pro && currentUser?.subscriptionTier === 'free';

            return (
              <Button
                key={item.id}
                variant="ghost"
                size="sm"
                className={`flex flex-col items-center gap-1 h-auto py-2 px-2 relative ${
                  activeTab === item.id ? 'text-blue-600' : 'text-gray-600'
                } ${isProFeature ? 'opacity-60' : ''}`}
                onClick={() => onTabChange(item.id)}
                disabled={isProFeature}
              >
                <span className="text-lg">{item.icon}</span>
                <span className="text-xs">{item.label}</span>
                {item.pro && currentUser?.subscriptionTier === 'free' && (
                  <Badge variant="outline" className="absolute -top-1 -right-1 w-4 h-4 text-xs p-0 text-xs">
                    P
                  </Badge>
                )}
                {item.id === 'reminders' && upcomingCount > 0 && (
                  <Badge variant="destructive" className="absolute -top-1 -right-1 w-5 h-5 text-xs p-0">
                    {upcomingCount}
                  </Badge>
                )}
              </Button>
            );
          })}
        </div>
      </div>
    </>
  );
}
