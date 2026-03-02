import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { useAppStats } from '../../contexts/AppStatsContext';
import {
  LayoutDashboard,
  FolderKanban,
  Target,
  Zap,
  FileSearch,
  LogOut,
  Bell,
  CreditCard,
  X,
  Radar,
  ChevronDown,
  BarChart3,
  Sparkles,
} from 'lucide-react';
import { cn } from '../../lib/utils';
import { useState } from 'react';

interface NavSection {
  title: string;
  items: NavItem[];
}

interface NavItem {
  path: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  badge?: boolean;
}

const navSections: NavSection[] = [
  {
    title: 'Analytics',
    items: [
      { path: '/app/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    ],
  },
  {
    title: 'Tracking',
    items: [
      { path: '/app/projects', label: 'Projects', icon: FolderKanban },
      { path: '/app/monitors', label: 'Monitors', icon: Target },
    ],
  },
  {
    title: 'Tools',
    items: [
      { path: '/app/instant-check', label: 'Instant Check', icon: Zap },
      { path: '/app/indexing', label: 'Indexing', icon: FileSearch },
      { path: '/app/geo-score', label: 'GEO Score', icon: Radar },
    ],
  },
  {
    title: 'Account',
    items: [
      { path: '/app/alerts', label: 'Alerts', icon: Bell, badge: true },
      { path: '/app/billing', label: 'Billing', icon: CreditCard },
    ],
  },
];

interface SidebarProps {
  onClose?: () => void;
}

export function Sidebar({ onClose }: SidebarProps) {
  const { pathname } = useLocation();
  const { profile, signOut } = useAuth();
  const { state: { unreadAlerts, keywordsUsed, keywordLimit } } = useAppStats();
  const [collapsedSections, setCollapsedSections] = useState<Set<string>>(new Set());

  const usagePercent = keywordLimit > 0 ? (keywordsUsed / keywordLimit) * 100 : 0;

  const toggleSection = (title: string) => {
    setCollapsedSections(prev => {
      const next = new Set(prev);
      if (next.has(title)) {
        next.delete(title);
      } else {
        next.add(title);
      }
      return next;
    });
  };

  return (
    <aside className="w-64 bg-background-secondary border-r border-border-subtle/50 mesh-bg-card flex flex-col h-screen overflow-y-auto overscroll-contain">
      <div className="px-6 py-5 flex items-center justify-between">
        <Link to="/app/dashboard" className="flex items-center gap-3" onClick={onClose}>
          <div className="w-9 h-9 btn-gradient rounded-lg flex items-center justify-center">
            <BarChart3 className="w-5 h-5 text-white" />
          </div>
          <span className="text-lg font-semibold text-text-primary">RankPulse</span>
        </Link>
        {onClose && (
          <button
            onClick={onClose}
            className="lg:hidden p-2 rounded-lg hover:bg-background-tertiary transition-colors"
            aria-label="Close menu"
          >
            <X className="w-5 h-5 text-text-muted" />
          </button>
        )}
      </div>

      <nav className="flex-1 px-3">
        {navSections.map((section) => {
          const isCollapsed = collapsedSections.has(section.title);
          return (
            <div key={section.title} className="mb-1">
              <button
                onClick={() => toggleSection(section.title)}
                className="w-full flex items-center justify-between px-3 py-1.5 text-xs font-semibold uppercase tracking-wider text-text-muted hover:text-text-secondary transition-colors"
              >
                {section.title}
                <ChevronDown className={cn('w-3 h-3 transition-transform', isCollapsed && '-rotate-90')} />
              </button>
              {!isCollapsed && (
                <ul className="space-y-0.5 mb-2">
                  {section.items.map((item) => {
                    const isActive = pathname === item.path || pathname.startsWith(`${item.path}/`);
                    const Icon = item.icon;
                    const showBadge = item.badge && unreadAlerts > 0;

                    return (
                      <li key={item.path}>
                        <Link
                          to={item.path}
                          onClick={onClose}
                          aria-current={isActive ? 'page' : undefined}
                          className={cn(
                            'relative flex items-center gap-3 px-3 py-2 rounded-lg transition-all duration-150',
                            isActive
                              ? 'bg-accent-soft text-accent'
                              : 'text-text-secondary hover:bg-background-tertiary hover:text-text-primary'
                          )}
                        >
                          {isActive && (
                            <span className="absolute left-0 top-1/2 -translate-y-1/2 w-0.5 h-5 bg-accent rounded-r" />
                          )}
                          <Icon className="w-4 h-4" />
                          <span className="text-sm font-medium">{item.label}</span>
                          {showBadge && (
                            <span
                              className="ml-auto bg-rank-down text-white text-xs font-bold px-1.5 py-0.5 rounded-full min-w-[20px] text-center"
                              aria-label={`${unreadAlerts} unread alerts`}
                            >
                              {unreadAlerts > 99 ? '99+' : unreadAlerts}
                            </span>
                          )}
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>
          );
        })}
      </nav>

      <div className="p-4 mx-3 mb-3 bg-background-tertiary border border-border-subtle rounded-lg">
        <div className="flex items-center justify-between mb-2">
          <span className="text-muted text-text-muted">Keywords Used</span>
          <span className="text-muted font-medium text-text-primary">
            {keywordsUsed} / {keywordLimit}
          </span>
        </div>
        <div className="h-1.5 bg-background-primary rounded-full overflow-hidden">
          <div
            className={cn(
              'h-full rounded-full transition-all duration-300',
              usagePercent >= 90 ? 'bg-rank-down' : 'bg-accent'
            )}
            style={{ width: `${Math.min(usagePercent, 100)}%` }}
          />
        </div>
        {profile?.plan === 'free' && (
          <Link to="/app/billing" className="block mt-3">
            <button className="w-full flex items-center justify-center gap-2 bg-accent text-white py-2 px-3 rounded-lg text-sm font-medium hover:bg-accent-hover transition-colors">
              <Sparkles className="w-4 h-4" />
              Upgrade Plan
            </button>
          </Link>
        )}
      </div>

      <div className="p-3 border-t border-border-subtle">
        <button
          onClick={signOut}
          className="w-full flex items-center gap-3 px-3 py-2 text-text-muted hover:text-text-primary hover:bg-background-tertiary rounded-lg transition-colors"
        >
          <LogOut className="w-5 h-5" />
          <span className="text-sm">Sign Out</span>
        </button>
      </div>
    </aside>
  );
}
