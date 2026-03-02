import { useState, useRef, useEffect } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { useAppStats } from '../../contexts/AppStatsContext';
import { Link } from 'react-router-dom';
import { Bell, User, LogOut, CreditCard } from 'lucide-react';

interface HeaderProps {
  title: string;
  subtitle?: string;
  actions?: React.ReactNode;
}

export function Header({ title, subtitle, actions }: HeaderProps) {
  const { profile, signOut } = useAuth();
  const { state: { unreadAlerts } } = useAppStats();
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setDropdownOpen(false);
      }
    }
    function handleEscapeKey(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        setDropdownOpen(false);
      }
    }
    if (dropdownOpen) {
      document.addEventListener('click', handleClickOutside);
      document.addEventListener('keydown', handleEscapeKey);
      return () => {
        document.removeEventListener('click', handleClickOutside);
        document.removeEventListener('keydown', handleEscapeKey);
      };
    }
  }, [dropdownOpen]);

  return (
    <header className="bg-background-secondary border-b border-border-subtle px-8 py-4 sticky top-0 z-30">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-h1 text-text-primary">{title}</h1>
          {subtitle && <p className="text-muted text-text-secondary mt-0.5">{subtitle}</p>}
        </div>

        <div className="flex items-center gap-4">
          {actions}

          <Link
            to="/app/alerts"
            className="relative p-2 text-text-muted hover:text-text-primary hover:bg-background-tertiary rounded-lg transition-colors"
          >
            <Bell className="w-5 h-5" />
            {unreadAlerts > 0 && <span className="absolute top-1 right-1 w-2.5 h-2.5 bg-rank-down rounded-full ring-2 ring-background-primary" />}
          </Link>

          <div ref={dropdownRef} className="relative flex items-center gap-3 pl-4 border-l border-border-subtle">
            <button
              onClick={() => setDropdownOpen((prev) => !prev)}
              className="flex items-center gap-3 hover:opacity-80 transition-opacity"
            >
              <div className="w-9 h-9 bg-accent-soft rounded-full flex items-center justify-center">
                <User className="w-5 h-5 text-accent" />
              </div>
              <div className="hidden sm:block text-left">
                <p className="text-sm font-medium text-text-primary">{profile?.email ?? 'User'}</p>
                <p className="text-label text-text-muted capitalize">{profile?.plan ?? 'free'} Plan</p>
              </div>
            </button>

            {dropdownOpen && (
              <div role="menu" className="absolute right-0 top-full mt-2 w-48 bg-background-secondary border border-border-subtle rounded-xl shadow-lg py-1 z-50">
                <Link
                  to="/app/billing"
                  role="menuitem"
                  onClick={() => setDropdownOpen(false)}
                  className="px-4 py-2 text-sm text-text-secondary hover:bg-background-tertiary hover:text-text-primary transition-colors flex items-center gap-2"
                >
                  <CreditCard className="w-4 h-4" />
                  Billing
                </Link>
                <div className="my-1 border-t border-border-subtle" />
                <button
                  role="menuitem"
                  onClick={() => {
                    setDropdownOpen(false);
                    signOut();
                  }}
                  className="w-full px-4 py-2 text-sm text-text-secondary hover:bg-background-tertiary hover:text-text-primary transition-colors flex items-center gap-2"
                >
                  <LogOut className="w-4 h-4" />
                  Logout
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
