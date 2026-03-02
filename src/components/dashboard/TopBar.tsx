import { useState, useEffect, useRef } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { Link } from 'react-router-dom';
import { ChevronDown, RefreshCw, User, Calendar, Check, CreditCard, LogOut } from 'lucide-react';
import type { Project } from '../../types/database';

const dateRangeOptions = [
  { value: '7d', label: 'Last 7 days' },
  { value: '30d', label: 'Last 30 days' },
  { value: '90d', label: 'Last 90 days' },
] as const;

interface TopBarProps {
  selectedProject: Project | null;
  onProjectChange: (project: Project | null) => void;
  dateRange: '7d' | '30d' | '90d';
  onDateRangeChange: (range: '7d' | '30d' | '90d') => void;
  onRefresh: () => void;
  isRefreshing?: boolean;
  lastUpdated?: Date | null;
  projects?: Project[];
}

export function TopBar({
  selectedProject,
  onProjectChange,
  dateRange,
  onDateRangeChange,
  onRefresh,
  isRefreshing,
  lastUpdated,
  projects = [],
}: TopBarProps) {
  const { profile, signOut } = useAuth();
  const [isProjectDropdownOpen, setIsProjectDropdownOpen] = useState(false);
  const [isDateDropdownOpen, setIsDateDropdownOpen] = useState(false);
  const [isProfileDropdownOpen, setIsProfileDropdownOpen] = useState(false);
  const profileDropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!isProjectDropdownOpen && !isDateDropdownOpen && !isProfileDropdownOpen) return;
    function handleEscapeKey(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        setIsProjectDropdownOpen(false);
        setIsDateDropdownOpen(false);
        setIsProfileDropdownOpen(false);
      }
    }
    function handleClickOutside(event: MouseEvent) {
      if (profileDropdownRef.current && !profileDropdownRef.current.contains(event.target as Node)) {
        setIsProfileDropdownOpen(false);
      }
    }
    document.addEventListener('keydown', handleEscapeKey);
    document.addEventListener('click', handleClickOutside);
    return () => {
      document.removeEventListener('keydown', handleEscapeKey);
      document.removeEventListener('click', handleClickOutside);
    };
  }, [isProjectDropdownOpen, isDateDropdownOpen, isProfileDropdownOpen]);

  return (
    <div className="h-14 bg-background-secondary border-b border-border-subtle px-6 flex items-center justify-between sticky top-0 z-30">
      <div className="flex items-center gap-4">
        <div className="relative">
          <button
            onClick={() => setIsProjectDropdownOpen(!isProjectDropdownOpen)}
            aria-expanded={isProjectDropdownOpen}
            aria-haspopup="listbox"
            className="flex items-center gap-2 px-3 py-2 bg-background-tertiary border border-border-subtle rounded-lg text-sm font-medium text-text-primary hover:border-accent transition-colors min-w-[180px] leading-none"
          >
            <span className="truncate leading-none">
              {selectedProject?.name || 'All Projects'}
            </span>
            <ChevronDown className="w-4 h-4 text-text-muted flex-shrink-0" />
          </button>

          {isProjectDropdownOpen && (
            <>
              <div
                className="fixed inset-0 z-10"
                onClick={() => setIsProjectDropdownOpen(false)}
              />
              <div role="listbox" className="absolute top-full left-0 mt-1 w-56 bg-background-secondary border border-border-subtle rounded-lg shadow-lg z-20 py-1 max-h-64 overflow-auto">
                <button
                  role="option"
                  aria-selected={!selectedProject}
                  onClick={() => {
                    onProjectChange(null);
                    setIsProjectDropdownOpen(false);
                  }}
                  className={`w-full px-3 py-2 text-left text-sm flex items-center justify-between hover:bg-background-tertiary ${
                    !selectedProject ? 'text-accent' : 'text-text-primary'
                  }`}
                >
                  All Projects
                  {!selectedProject && <Check className="w-4 h-4" />}
                </button>
                {projects.map((project) => (
                  <button
                    key={project.id}
                    role="option"
                    aria-selected={selectedProject?.id === project.id}
                    onClick={() => {
                      onProjectChange(project);
                      setIsProjectDropdownOpen(false);
                    }}
                    className={`w-full px-3 py-2 text-left text-sm flex items-center justify-between hover:bg-background-tertiary ${
                      selectedProject?.id === project.id ? 'text-accent' : 'text-text-primary'
                    }`}
                  >
                    <span className="truncate">{project.name}</span>
                    {selectedProject?.id === project.id && <Check className="w-4 h-4" />}
                  </button>
                ))}
              </div>
            </>
          )}
        </div>

        <div className="relative">
          <button
            onClick={() => setIsDateDropdownOpen(!isDateDropdownOpen)}
            aria-expanded={isDateDropdownOpen}
            aria-haspopup="listbox"
            className="flex items-center gap-2 px-3 py-2 bg-background-tertiary border border-border-subtle rounded-lg text-sm font-medium text-text-primary hover:border-accent transition-colors leading-none"
          >
            <Calendar className="w-4 h-4 text-text-muted flex-shrink-0" />
            <span className="leading-none">{dateRangeOptions.find(o => o.value === dateRange)?.label}</span>
            <ChevronDown className="w-4 h-4 text-text-muted flex-shrink-0" />
          </button>

          {isDateDropdownOpen && (
            <>
              <div
                className="fixed inset-0 z-10"
                onClick={() => setIsDateDropdownOpen(false)}
              />
              <div role="listbox" className="absolute top-full left-0 mt-1 w-40 bg-background-secondary border border-border-subtle rounded-lg shadow-lg z-20 py-1">
                {dateRangeOptions.map((option) => (
                  <button
                    key={option.value}
                    role="option"
                    aria-selected={dateRange === option.value}
                    onClick={() => {
                      onDateRangeChange(option.value);
                      setIsDateDropdownOpen(false);
                    }}
                    className={`w-full px-3 py-2 text-left text-sm flex items-center justify-between hover:bg-background-tertiary ${
                      dateRange === option.value ? 'text-accent' : 'text-text-primary'
                    }`}
                  >
                    {option.label}
                    {dateRange === option.value && <Check className="w-4 h-4" />}
                  </button>
                ))}
              </div>
            </>
          )}
        </div>
      </div>

      <div className="flex items-center gap-4">
        <div className="flex items-center gap-2 px-3 py-2 text-sm text-text-secondary">
          <button
            onClick={onRefresh}
            disabled={isRefreshing}
            className="hover:text-text-primary transition-colors disabled:opacity-50"
          >
            <RefreshCw className={`w-4 h-4 ${isRefreshing ? 'animate-spin' : ''}`} />
          </button>
          {lastUpdated && (
            <span className="text-text-muted leading-none">
              Updated {lastUpdated.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
            </span>
          )}
        </div>

        <div ref={profileDropdownRef} className="relative flex items-center gap-3 pl-4 border-l border-border-subtle">
          <button
            onClick={() => setIsProfileDropdownOpen((prev) => !prev)}
            className="flex items-center gap-3 hover:opacity-80 transition-opacity"
          >
            <div className="w-8 h-8 bg-accent-soft rounded-full flex items-center justify-center flex-shrink-0">
              <User className="w-4 h-4 text-accent" />
            </div>
            <div className="hidden sm:block text-left">
              <p className="text-sm font-medium text-text-primary leading-none">{profile?.email?.split('@')[0] ?? 'User'}</p>
              <p className="text-[11px] text-text-muted capitalize leading-none mt-1">{profile?.plan ?? 'free'} Plan</p>
            </div>
          </button>

          {isProfileDropdownOpen && (
            <div role="menu" className="absolute right-0 top-full mt-2 w-48 bg-background-secondary border border-border-subtle rounded-xl shadow-lg py-1 z-50">
              <Link
                to="/app/billing"
                role="menuitem"
                onClick={() => setIsProfileDropdownOpen(false)}
                className="px-4 py-2 text-sm text-text-secondary hover:bg-background-tertiary hover:text-text-primary transition-colors flex items-center gap-2"
              >
                <CreditCard className="w-4 h-4" />
                Billing
              </Link>
              <div className="my-1 border-t border-border-subtle" />
              <button
                role="menuitem"
                onClick={() => {
                  setIsProfileDropdownOpen(false);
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
  );
}
