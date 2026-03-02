import { createContext, useContext, useState, useEffect, useCallback, type ReactNode } from 'react';
import { supabase } from '../lib/supabase';
import { useAuth } from './AuthContext';

interface AppStatsState {
  unreadAlerts: number;
  keywordsUsed: number;
  keywordLimit: number;
}

interface AppStatsActions {
  refreshStats: () => void;
}

interface AppStatsContextValue {
  state: AppStatsState;
  actions: AppStatsActions;
}

const AppStatsContext = createContext<AppStatsContextValue | null>(null);

export function AppStatsProvider({ children }: { children: ReactNode }) {
  const { user, profile } = useAuth();
  const [unreadAlerts, setUnreadAlerts] = useState(0);
  const [keywordsUsed, setKeywordsUsed] = useState(0);

  const userId = user?.id;

  const loadStats = useCallback(async () => {
    if (!userId) return;

    try {
      const [alertsRes, projectsRes] = await Promise.all([
        supabase
          .from('alerts')
          .select('id', { count: 'exact', head: true })
          .eq('user_id', userId)
          .eq('is_read', false),
        supabase
          .from('projects')
          .select('id')
          .eq('user_id', userId),
      ]);

      const projectIds = (projectsRes.data || []).map(p => p.id);
      const monitorsRes = projectIds.length > 0
        ? await supabase
            .from('monitors')
            .select('id', { count: 'exact', head: true })
            .in('project_id', projectIds)
        : { count: 0, error: null };

      if (alertsRes.error) console.error('Failed to load alerts count:', alertsRes.error.message);
      if (monitorsRes.error) console.error('Failed to load monitors count:', monitorsRes.error.message);

      setUnreadAlerts(alertsRes.count || 0);
      setKeywordsUsed(monitorsRes.count || 0);
    } catch (err) {
      console.error('Error loading app stats:', err);
    }
  }, [userId]);

  useEffect(() => {
    if (userId) {
      loadStats();
    }
  }, [userId, loadStats]);

  const keywordLimit = profile?.keyword_limit ?? 10;

  const value: AppStatsContextValue = {
    state: { unreadAlerts, keywordsUsed, keywordLimit },
    actions: { refreshStats: loadStats },
  };

  return (
    <AppStatsContext.Provider value={value}>
      {children}
    </AppStatsContext.Provider>
  );
}

const defaultValue: AppStatsContextValue = {
  state: { unreadAlerts: 0, keywordsUsed: 0, keywordLimit: 10 },
  actions: { refreshStats: () => {} },
};

export function useAppStats() {
  const context = useContext(AppStatsContext);
  // Return defaults when used outside AppStatsProvider (e.g., public SEO pages)
  return context ?? defaultValue;
}
