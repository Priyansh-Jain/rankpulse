import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Header } from '../components/layout/Header';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { EmptyState } from '../components/ui/EmptyState';
import { SEOHead } from '../components/seo/SEOHead';
import { supabase } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';
import { formatDateTime } from '../lib/utils';
import {
  Bell,
  BellOff,
  TrendingUp,
  TrendingDown,
  AlertTriangle,
  CheckCircle,
  Info,
  Trash2,
  Check,
  ExternalLink,
} from 'lucide-react';
import { useToast } from '../contexts/ToastContext';
import { useAppStats } from '../contexts/AppStatsContext';

/** Structured shape of the `data` JSON column on alerts for rank-change alerts */
interface AlertData {
  keyword?: string;
  project?: string;
  previous_position?: number;
  new_position?: number;
  [key: string]: unknown;
}

interface Alert {
  id: string;
  monitor_id: string | null;
  alert_type: string;
  title: string;
  message: string;
  data: AlertData | null;
  is_read: boolean;
  created_at: string;
  monitors?: { hid: string } | null;
}

const alertTypeConfig: Record<string, { icon: typeof Bell; color: string; bg: string }> = {
  rank_improved: { icon: TrendingUp, color: 'text-rank-up', bg: 'bg-rank-up/10' },
  rank_dropped: { icon: TrendingDown, color: 'text-rank-down', bg: 'bg-rank-down/10' },
  not_indexed: { icon: AlertTriangle, color: 'text-amber-400', bg: 'bg-amber-400/10' },
  indexed: { icon: CheckCircle, color: 'text-rank-up', bg: 'bg-rank-up/10' },
  error: { icon: AlertTriangle, color: 'text-rank-down', bg: 'bg-rank-down/10' },
  system: { icon: Info, color: 'text-accent', bg: 'bg-accent-soft' },
};

export function AlertsPage() {
  const { user } = useAuth();
  const { toast } = useToast();
  const { actions: { refreshStats } } = useAppStats();
  const [alerts, setAlerts] = useState<Alert[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<'all' | 'unread'>('all');

  useEffect(() => {
    if (user) loadAlerts();
  }, [user]);

  async function loadAlerts() {
    if (!user) return;
    try {
      const { data, error } = await supabase
        .from('alerts')
        .select('*, monitors(hid)')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false })
        .limit(100);

      if (error) {
        console.error('Error loading alerts:', error);
      }
      setAlerts((data || []) as Alert[]);
    } catch (err) {
      console.error('Error loading alerts:', err);
    } finally {
      setLoading(false);
    }
  }

  async function markAsRead(alertId: string) {
    if (!user) return;
    try {
      const { error } = await supabase.from('alerts').update({ is_read: true }).eq('id', alertId).eq('user_id', user.id);
      if (error) {
        console.error('Error marking alert as read:', error);
        toast.error('Failed to mark alert as read');
        return;
      }
      setAlerts(prev => prev.map(a => a.id === alertId ? { ...a, is_read: true } : a));
      refreshStats();
    } catch (err) {
      console.error('Error marking alert as read:', err);
      toast.error('Failed to mark alert as read');
    }
  }

  async function markAllAsRead() {
    if (!user) return;
    const unreadIds = alerts.filter(a => !a.is_read).map(a => a.id);
    if (unreadIds.length === 0) return;

    try {
      const { error } = await supabase.from('alerts').update({ is_read: true }).in('id', unreadIds).eq('user_id', user.id);
      if (error) {
        console.error('Error marking all alerts as read:', error);
        toast.error('Failed to mark alerts as read');
        return;
      }
      setAlerts(prev => prev.map(a => ({ ...a, is_read: true })));
      refreshStats();
      toast.success('All alerts marked as read');
    } catch (err) {
      console.error('Error marking all alerts as read:', err);
      toast.error('Failed to mark alerts as read');
    }
  }

  async function deleteAlert(alertId: string) {
    if (!user) return;
    try {
      const { error } = await supabase.from('alerts').delete().eq('id', alertId).eq('user_id', user.id);
      if (error) {
        console.error('Error deleting alert:', error);
        toast.error('Failed to delete alert');
        return;
      }
      setAlerts(prev => prev.filter(a => a.id !== alertId));
      refreshStats();
    } catch (err) {
      console.error('Error deleting alert:', err);
      toast.error('Failed to delete alert');
    }
  }

  async function clearAllRead() {
    if (!user) return;
    const readIds = alerts.filter(a => a.is_read).map(a => a.id);
    if (readIds.length === 0) return;

    try {
      const { error } = await supabase.from('alerts').delete().in('id', readIds).eq('user_id', user.id);
      if (error) {
        console.error('Error clearing read alerts:', error);
        toast.error('Failed to clear read alerts');
        return;
      }
      setAlerts(prev => prev.filter(a => !a.is_read));
      refreshStats();
      toast.info('Read alerts cleared');
    } catch (err) {
      console.error('Error clearing read alerts:', err);
      toast.error('Failed to clear read alerts');
    }
  }

  const { filteredAlerts, unreadCount } = useMemo(() => ({
    filteredAlerts: alerts.filter(a => filter === 'all' || !a.is_read),
    unreadCount: alerts.filter(a => !a.is_read).length,
  }), [alerts, filter]);

  return (
    <div>
      <SEOHead title="Alerts" description="View and manage your ranking alerts and notifications" noindex={true} />
      <Header
        title="Alerts"
        subtitle={unreadCount > 0 ? `${unreadCount} unread notifications` : 'All caught up!'}
        actions={
          <div className="flex items-center gap-2">
            {unreadCount > 0 && (
              <Button variant="outline" icon={<Check className="w-4 h-4" />} onClick={markAllAsRead}>
                Mark All Read
              </Button>
            )}
            {alerts.filter(a => a.is_read).length > 0 && (
              <Button variant="ghost" icon={<Trash2 className="w-4 h-4" />} onClick={clearAllRead}>
                Clear Read
              </Button>
            )}
          </div>
        }
      />

      <div className="p-8">
        <div className="flex items-center gap-4 mb-6">
          <button
            onClick={() => setFilter('all')}
            className={`px-4 py-2 rounded-lg font-medium transition-colors ${
              filter === 'all'
                ? 'bg-accent text-white'
                : 'text-text-secondary hover:bg-background-tertiary'
            }`}
          >
            All ({alerts.length})
          </button>
          <button
            onClick={() => setFilter('unread')}
            className={`px-4 py-2 rounded-lg font-medium transition-colors ${
              filter === 'unread'
                ? 'bg-accent text-white'
                : 'text-text-secondary hover:bg-background-tertiary'
            }`}
          >
            Unread ({unreadCount})
          </button>
        </div>

        {loading ? (
          <Card className="animate-pulse">
            <div className="h-48 bg-background-tertiary rounded" />
          </Card>
        ) : filteredAlerts.length === 0 ? (
          <Card>
            <EmptyState
              icon={filter === 'unread' ? BellOff : Bell}
              title={filter === 'unread' ? 'No unread alerts' : 'No alerts yet'}
              description={
                filter === 'unread'
                  ? "You're all caught up! No new notifications."
                  : 'Alerts will appear here when your keyword rankings change significantly.'
              }
            />
          </Card>
        ) : (
          <div className="space-y-3">
            {filteredAlerts.map((alert) => {
              const config = alertTypeConfig[alert.alert_type] || alertTypeConfig.system;
              const Icon = config.icon;

              return (
                <Card
                  key={alert.id}
                  className={`transition-all ${!alert.is_read ? 'border-l-4 border-l-accent' : ''}`}
                >
                  <div className="flex items-start gap-4">
                    <div className={`w-10 h-10 ${config.bg} rounded-lg flex items-center justify-center flex-shrink-0`}>
                      <Icon className={`w-5 h-5 ${config.color}`} />
                    </div>

                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-4">
                        <div>
                          <h3 className={`font-semibold ${!alert.is_read ? 'text-text-primary' : 'text-text-secondary'}`}>
                            {alert.title}
                          </h3>
                          <p className="text-text-muted mt-1">{alert.message}</p>

                          {alert.data && alert.data.keyword && (
                            <div className="mt-3 flex items-center gap-4 text-muted">
                              <span className="text-text-muted">
                                Project: <span className="font-medium text-text-secondary">{alert.data.project}</span>
                              </span>
                              {alert.data.previous_position && (
                                <span className="text-text-muted">
                                  Position: #{alert.data.previous_position} → #{alert.data.new_position}
                                </span>
                              )}
                            </div>
                          )}
                        </div>

                        <div className="flex items-center gap-2 flex-shrink-0">
                          <span className="text-muted text-text-muted">
                            {formatDateTime(alert.created_at)}
                          </span>
                        </div>
                      </div>

                      <div className="mt-3 flex items-center gap-2">
                        {!alert.is_read && (
                          <Button variant="ghost" size="sm" onClick={() => markAsRead(alert.id)}>
                            Mark as read
                          </Button>
                        )}
                        {alert.monitors?.hid && (
                          <Link to={`/app/monitors/${alert.monitors.hid}`}>
                            <Button variant="ghost" size="sm" icon={<ExternalLink className="w-3 h-3" />}>
                              View Monitor
                            </Button>
                          </Link>
                        )}
                        <button
                          onClick={() => deleteAlert(alert.id)}
                          className="p-2 text-text-muted hover:text-rank-down hover:bg-rank-down/10 rounded transition-colors"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                </Card>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
