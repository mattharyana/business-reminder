'use client';

import { useState, useEffect } from 'react';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ArcElement,
  PointElement,
  LineElement,
} from 'chart.js';
import { Bar, Pie, Line } from 'react-chartjs-2';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { reminderStore } from '@/lib/store';
import { UserAnalytics, Reminder } from '@/lib/types';
import { format, subMonths, startOfMonth, endOfMonth } from 'date-fns';

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  ArcElement,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend
);

interface AnalyticsDashboardProps {
  userId: string;
}

export function AnalyticsDashboard({ userId }: AnalyticsDashboardProps) {
  const [timeRange, setTimeRange] = useState('3_months');
  const [analytics, setAnalytics] = useState<UserAnalytics | null>(null);

  useEffect(() => {
    // Generate analytics data
    const reminders = reminderStore.getReminders(userId);
    const contacts = reminderStore.getContacts(userId);

    const monthsToShow = timeRange === '1_month' ? 1 : timeRange === '3_months' ? 3 : 12;
    const monthlyUsage = [];

    for (let i = monthsToShow - 1; i >= 0; i--) {
      const month = subMonths(new Date(), i);
      const monthStart = startOfMonth(month);
      const monthEnd = endOfMonth(month);

      const monthReminders = reminders.filter(r =>
        r.createdAt >= monthStart && r.createdAt <= monthEnd
      );

      const notifications = monthReminders.reduce((sum, r) =>
        sum + (r.analytics?.totalSent || 0), 0
      );

      monthlyUsage.push({
        month: format(month, 'MMM yyyy'),
        reminders: monthReminders.length,
        notifications,
        cost: notifications * 0.05, // Estimated cost
      });
    }

    const channelDistribution: { [key: string]: number } = {};
    const typePerformance: { [key: string]: { count: number; sent: number } } = {};

    reminders.forEach(reminder => {
      reminder.notificationChannels?.forEach(channel => {
        if (channel.enabled) {
          channelDistribution[channel.type] = (channelDistribution[channel.type] || 0) + 1;
        }
      });

      if (!typePerformance[reminder.reminderType]) {
        typePerformance[reminder.reminderType] = { count: 0, sent: 0 };
      }
      typePerformance[reminder.reminderType].count++;
      typePerformance[reminder.reminderType].sent += reminder.analytics?.totalSent || 0;
    });

    const topPerformingTypes = Object.entries(typePerformance).map(([type, data]) => ({
      type: type as Reminder['reminderType'],
      count: data.count,
      successRate: data.sent > 0 ? (data.sent / data.count) * 100 : 0,
    }));

    const totalNotifications = reminders.reduce((sum, r) => sum + (r.analytics?.totalSent || 0), 0);
    const avgDeliveryRate = reminders.length > 0
      ? reminders.reduce((sum, r) => sum + (r.analytics?.deliveryRate || 0), 0) / reminders.length
      : 0;

    setAnalytics({
      totalReminders: reminders.length,
      totalContacts: contacts.length,
      totalNotificationsSent: totalNotifications,
      averageDeliveryRate: avgDeliveryRate,
      monthlyUsage,
      channelDistribution,
      topPerformingTypes,
    });
  }, [userId, timeRange]);

  if (!analytics) {
    return <div>Loading analytics...</div>;
  }

  const channelData = {
    labels: Object.keys(analytics.channelDistribution),
    datasets: [
      {
        data: Object.values(analytics.channelDistribution),
        backgroundColor: [
          '#3B82F6', // email - blue
          '#10B981', // sms - green
          '#25D366', // whatsapp - green
          '#F59E0B', // voice - amber
          '#8B5CF6', // push - purple
        ],
        borderWidth: 2,
        borderColor: '#fff',
      },
    ],
  };

  const monthlyData = {
    labels: analytics.monthlyUsage.map(m => m.month),
    datasets: [
      {
        label: 'Reminders Created',
        data: analytics.monthlyUsage.map(m => m.reminders),
        backgroundColor: '#3B82F6',
        borderColor: '#2563EB',
        borderWidth: 1,
      },
      {
        label: 'Notifications Sent',
        data: analytics.monthlyUsage.map(m => m.notifications),
        backgroundColor: '#10B981',
        borderColor: '#059669',
        borderWidth: 1,
      },
    ],
  };

  const costData = {
    labels: analytics.monthlyUsage.map(m => m.month),
    datasets: [
      {
        label: 'Cost ($)',
        data: analytics.monthlyUsage.map(m => m.cost),
        borderColor: '#F59E0B',
        backgroundColor: 'rgba(245, 158, 11, 0.1)',
        borderWidth: 2,
        fill: true,
      },
    ],
  };

  const typeIcons = {
    payment: '💰',
    medical: '💊',
    appointment: '📅',
    family: '👨‍👩‍👧‍👦',
    general: '📝',
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold">Analytics Dashboard</h1>
          <p className="text-gray-600">Track your reminder performance and usage</p>
        </div>
        <Select value={timeRange} onValueChange={setTimeRange}>
          <SelectTrigger className="w-40">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="1_month">Last Month</SelectItem>
            <SelectItem value="3_months">Last 3 Months</SelectItem>
            <SelectItem value="12_months">Last Year</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="text-2xl font-bold text-blue-600">{analytics.totalReminders}</div>
            <p className="text-sm text-gray-600">Total Reminders</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="text-2xl font-bold text-green-600">{analytics.totalContacts}</div>
            <p className="text-sm text-gray-600">Total Contacts</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="text-2xl font-bold text-purple-600">{analytics.totalNotificationsSent}</div>
            <p className="text-sm text-gray-600">Notifications Sent</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="text-2xl font-bold text-orange-600">{analytics.averageDeliveryRate.toFixed(1)}%</div>
            <p className="text-sm text-gray-600">Avg Delivery Rate</p>
          </CardContent>
        </Card>
      </div>

      {/* Charts Row 1 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Monthly Activity</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-80">
              <Bar
                data={monthlyData}
                options={{
                  responsive: true,
                  maintainAspectRatio: false,
                  plugins: {
                    legend: {
                      position: 'top' as const,
                    },
                  },
                  scales: {
                    y: {
                      beginAtZero: true,
                    },
                  },
                }}
              />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Notification Channels</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-80">
              {Object.keys(analytics.channelDistribution).length > 0 ? (
                <Pie
                  data={channelData}
                  options={{
                    responsive: true,
                    maintainAspectRatio: false,
                    plugins: {
                      legend: {
                        position: 'bottom' as const,
                      },
                    },
                  }}
                />
              ) : (
                <div className="flex items-center justify-center h-full text-gray-500">
                  No channel data available
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Charts Row 2 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Cost Analysis</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-80">
              <Line
                data={costData}
                options={{
                  responsive: true,
                  maintainAspectRatio: false,
                  plugins: {
                    legend: {
                      position: 'top' as const,
                    },
                  },
                  scales: {
                    y: {
                      beginAtZero: true,
                    },
                  },
                }}
              />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Top Performing Types</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {analytics.topPerformingTypes
                .sort((a, b) => b.successRate - a.successRate)
                .slice(0, 5)
                .map((type, index) => (
                  <div key={type.type} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                    <div className="flex items-center gap-3">
                      <span className="text-2xl">{typeIcons[type.type]}</span>
                      <div>
                        <p className="font-medium capitalize">{type.type}</p>
                        <p className="text-sm text-gray-600">{type.count} reminders</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <Badge variant={type.successRate > 80 ? 'default' : type.successRate > 60 ? 'secondary' : 'outline'}>
                        {type.successRate.toFixed(1)}%
                      </Badge>
                    </div>
                  </div>
                ))}
              {analytics.topPerformingTypes.length === 0 && (
                <p className="text-center text-gray-500 py-8">No data available yet</p>
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Monthly Usage Table */}
      <Card>
        <CardHeader>
          <CardTitle>Monthly Usage Breakdown</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b">
                  <th className="text-left p-2">Month</th>
                  <th className="text-right p-2">Reminders</th>
                  <th className="text-right p-2">Notifications</th>
                  <th className="text-right p-2">Est. Cost</th>
                </tr>
              </thead>
              <tbody>
                {analytics.monthlyUsage.map((month, index) => (
                  <tr key={index} className="border-b">
                    <td className="p-2 font-medium">{month.month}</td>
                    <td className="text-right p-2">{month.reminders}</td>
                    <td className="text-right p-2">{month.notifications}</td>
                    <td className="text-right p-2">${month.cost.toFixed(2)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
