import { useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Bell,
  Building2,
  Check,
  CheckCheck,
  ChevronDown,
  HelpCircle,
  LogOut,
  Menu,
  Settings,
  User,
} from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { Dropdown, DropdownItem, SearchInput, StatusBadge } from '@/components/common';
import { cn } from '@/utils/cn';

const SEVERITY_DOT = {
  critical: 'bg-rose-500',
  warning: 'bg-amber-500',
  info: 'bg-sky-500',
  success: 'bg-emerald-500',
};

export function Topbar() {
  const navigate = useNavigate();
  const searchWrapperRef = useRef(null);
  const {
    setMobileNavOpen,
    workspaces,
    activeWorkspace,
    setActiveWorkspaceId,
    user,
    globalSearch,
    setGlobalSearch,
    notifications,
    unreadCount,
    markNotificationRead,
    markAllNotificationsRead,
  } = useApp();

  // Keyboard shortcut Ctrl/Cmd + K focuses global search
  useEffect(() => {
    function handleKeyDown(event) {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        const input = searchWrapperRef.current?.querySelector('input');
        input?.focus();
      }
    }
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, []);

  return (
    <header className="sticky top-0 z-30 flex h-16 shrink-0 items-center justify-between gap-3 border-b border-silver-200/90 bg-white/95 px-4 backdrop-blur-sm sm:px-6">
      {/* Left: Mobile Menu + Workspace Selector */}
      <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
        <button
          type="button"
          onClick={() => setMobileNavOpen(true)}
          aria-label="Open navigation menu"
          className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-[10px] border border-silver-200 bg-white text-navy-900 hover:bg-silver-50 lg:hidden"
        >
          <Menu className="h-4.5 w-4.5" />
        </button>

        {/* Workspace Selector Dropdown */}
        <Dropdown
          align="left"
          widthClass="w-72"
          trigger={
            <div className="flex items-center gap-2.5 rounded-[10px] border border-silver-200 bg-silver-50/70 px-3 py-1.5 transition-colors hover:border-silver-300 hover:bg-white">
              <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-navy-900 text-white">
                <Building2 className="h-3.5 w-3.5" aria-hidden="true" />
              </div>
              <div className="hidden text-left sm:block min-w-0">
                <div className="max-w-[140px] truncate text-xs font-semibold text-navy-900 leading-tight">
                  {activeWorkspace.name}
                </div>
                <div className="text-[10px] text-silver-600 leading-tight">
                  {activeWorkspace.environment} · {activeWorkspace.region}
                </div>
              </div>
              <ChevronDown className="h-3.5 w-3.5 text-silver-500 shrink-0" aria-hidden="true" />
            </div>
          }
        >
          {(close) => (
            <div className="p-2">
              <div className="px-2.5 py-1.5 text-[10px] font-semibold uppercase tracking-wider text-silver-600">
                Switch Workspace
              </div>
              <div className="mt-0.5 space-y-1">
                {workspaces.map((ws) => {
                  const selected = ws.id === activeWorkspace.id;
                  return (
                    <button
                      key={ws.id}
                      type="button"
                      onClick={() => {
                        setActiveWorkspaceId(ws.id);
                        close();
                      }}
                      className={cn(
                        'flex w-full items-center justify-between gap-2 rounded-lg px-2.5 py-2 text-left transition-colors',
                        selected
                          ? 'bg-violet-50 text-violet-900 ring-1 ring-violet-200/70'
                          : 'hover:bg-silver-100 text-navy-900'
                      )}
                    >
                      <div className="min-w-0">
                        <div className="truncate text-xs font-semibold">{ws.name}</div>
                        <div className="mt-0.5 flex items-center gap-1.5 text-[11px] text-silver-600">
                          <StatusBadge status={ws.environment} dot={false} size="xs" />
                          <span>{ws.apiCount} APIs</span>
                        </div>
                      </div>
                      {selected && <Check className="h-4 w-4 shrink-0 text-violet-600" />}
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </Dropdown>
      </div>

      {/* Center: Global Search */}
      <div
        ref={searchWrapperRef}
        className="hidden md:block flex-1 max-w-md mx-2"
      >
        <SearchInput
          value={globalSearch}
          onChange={setGlobalSearch}
          placeholder="Search APIs, endpoints, test suites, incidents..."
          ariaLabel="Global search"
          shortcutHint="Ctrl K"
        />
      </div>

      {/* Right: Notifications & Profile */}
      <div className="flex items-center gap-2 shrink-0">
        {/* Notification Panel */}
        <Dropdown
          align="right"
          widthClass="w-[340px] max-w-[92vw]"
          trigger={
            <div
              aria-label={`Notifications (${unreadCount} unread)`}
              className="relative inline-flex h-9 w-9 items-center justify-center rounded-[10px] border border-silver-200 bg-white text-navy-800 transition-colors hover:border-silver-300 hover:bg-silver-50"
            >
              <Bell className="h-[18px] w-[18px]" aria-hidden="true" />
              {unreadCount > 0 && (
                <span className="absolute -right-1 -top-1 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-violet-600 px-1 text-[10px] font-bold text-white ring-2 ring-white tabular-nums">
                  {unreadCount}
                </span>
              )}
            </div>
          }
        >
          {() => (
            <div>
              <div className="flex items-center justify-between border-b border-silver-100 px-4 py-3">
                <div>
                  <h3 className="text-xs font-semibold text-navy-900">Notifications</h3>
                  <p className="text-[11px] text-silver-600">{unreadCount} unread alerts</p>
                </div>
                {unreadCount > 0 && (
                  <button
                    type="button"
                    onClick={markAllNotificationsRead}
                    className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-[11px] font-medium text-violet-700 hover:bg-violet-50 transition-colors"
                  >
                    <CheckCheck className="h-3.5 w-3.5" />
                    Mark all read
                  </button>
                )}
              </div>

              <div className="max-h-80 divide-y divide-silver-100 overflow-y-auto custom-scrollbar">
                {notifications.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => markNotificationRead(item.id)}
                    className={cn(
                      'flex w-full items-start gap-3 px-4 py-3 text-left transition-colors hover:bg-silver-50',
                      !item.read && 'bg-violet-50/40'
                    )}
                  >
                    <span
                      className={cn(
                        'mt-1.5 h-2 w-2 shrink-0 rounded-full',
                        SEVERITY_DOT[item.severity] || 'bg-silver-400'
                      )}
                      aria-hidden="true"
                    />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-start justify-between gap-2">
                        <p
                          className={cn(
                            'text-xs leading-snug text-navy-900',
                            !item.read ? 'font-semibold' : 'font-medium'
                          )}
                        >
                          {item.title}
                        </p>
                        <span className="shrink-0 text-[10px] text-silver-500">
                          {item.time}
                        </span>
                      </div>
                      <p className="mt-1 text-[11px] leading-relaxed text-silver-600">
                        {item.description}
                      </p>
                    </div>
                  </button>
                ))}
              </div>

              <div className="border-t border-silver-100 bg-silver-50/60 px-4 py-2 text-center rounded-b-xl">
                <button
                  type="button"
                  onClick={() => navigate('/incidents')}
                  className="text-xs font-medium text-violet-700 hover:text-violet-800"
                >
                  View all incidents
                </button>
              </div>
            </div>
          )}
        </Dropdown>

        <div className="h-6 w-px bg-silver-200 mx-0.5 hidden sm:block" aria-hidden="true" />

        {/* User Profile Dropdown */}
        <Dropdown
          align="right"
          widthClass="w-60"
          trigger={
            <div className="flex items-center gap-2.5 rounded-[10px] p-1 pr-2 transition-colors hover:bg-silver-100">
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full brand-gradient text-xs font-semibold text-white ring-2 ring-violet-100">
                {user.initials}
              </div>
              <div className="hidden text-left sm:block min-w-0">
                <div className="truncate text-xs font-semibold text-navy-900 leading-tight">
                  {user.name}
                </div>
                <div className="truncate text-[10px] text-silver-600 leading-tight">
                  {user.role}
                </div>
              </div>
              <ChevronDown className="hidden h-3.5 w-3.5 text-silver-500 sm:block" aria-hidden="true" />
            </div>
          }
        >
          {(close) => (
            <div className="p-1.5">
              <div className="border-b border-silver-100 px-3 py-2.5 mb-1">
                <p className="truncate text-xs font-semibold text-navy-900">{user.name}</p>
                <p className="truncate text-[11px] text-silver-600">{user.email}</p>
                <p className="mt-1 inline-block rounded bg-violet-50 px-1.5 py-0.5 text-[10px] font-medium text-violet-700">
                  {user.organization}
                </p>
              </div>
              <DropdownItem
                icon={User}
                onClick={() => {
                  close();
                  navigate('/settings');
                }}
              >
                Profile & Preferences
              </DropdownItem>
              <DropdownItem
                icon={Settings}
                onClick={() => {
                  close();
                  navigate('/settings');
                }}
              >
                Workspace Settings
              </DropdownItem>
              <DropdownItem
                icon={HelpCircle}
                onClick={() => {
                  close();
                  navigate('/reports');
                }}
              >
                SLA Documentation
              </DropdownItem>
              <div className="my-1 border-t border-silver-100" />
              <DropdownItem
                icon={LogOut}
                danger
                onClick={() => {
                  close();
                  navigate('/');
                }}
              >
                Sign out (Demo)
              </DropdownItem>
            </div>
          )}
        </Dropdown>
      </div>
    </header>
  );
}

export default Topbar;
