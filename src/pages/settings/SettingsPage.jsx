import { useState, useEffect, useCallback } from 'react';
import { motion } from 'framer-motion';
import {
  Bell,
  Building2,
  CheckCircle2,
  Palette,
  Settings,
  ShieldCheck,
  Sparkles,
  User,
} from 'lucide-react';
import { ErrorState, TableSkeleton } from '@/components/common';
import {
  AppearanceSettings,
  GeneralSettings,
  NotificationSettings,
  ProfileSettings,
  SecuritySettings,
  WorkspaceSettings,
} from '@/components/settings';
import { settingsService } from '@/services';
import { cn } from '@/utils/cn';
import { useQueryTab } from '@/hooks/useQueryTab';

const SECTIONS = [
  { id: 'profile', label: 'Profile', icon: User },
  { id: 'workspace', label: 'Workspace', icon: Building2 },
  { id: 'appearance', label: 'Appearance', icon: Palette },
  { id: 'notifications', label: 'Notifications', icon: Bell },
  { id: 'general', label: 'General', icon: Settings },
  { id: 'security', label: 'Security', icon: ShieldCheck },
];

const VALID_SECTION_IDS = SECTIONS.map((s) => s.id);

export function SettingsPage() {
  const [activeSection, setActiveSection] = useQueryTab('profile', VALID_SECTION_IDS, 'section');
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState('');

  const [profile, setProfile] = useState({});
  const [workspace, setWorkspace] = useState({});
  const [appearance, setAppearance] = useState({ theme: 'light', density: 'comfortable' });
  const [notifications, setNotifications] = useState({});
  const [general, setGeneral] = useState({});
  const [security, setSecurity] = useState(null);

  const [toast, setToast] = useState('');
  const showToast = useCallback((msg) => {
    setToast(msg);
    window.setTimeout(() => setToast((c) => (c === msg ? '' : c)), 3200);
  }, []);

  const loadSettings = useCallback(async () => {
    setErrorMessage('');
    try {
      const [p, w, a, n, g, s] = await Promise.all([
        settingsService.getProfileSettings(),
        settingsService.getWorkspaceSettings(),
        settingsService.getAppearanceSettings(),
        settingsService.getNotificationSettings(),
        settingsService.getGeneralSettings(),
        settingsService.getSecurityOverview(),
      ]);
      setProfile(p);
      setWorkspace(w);
      setAppearance(a);
      setNotifications(n);
      setGeneral(g);
      setSecurity(s);
    } catch (err) {
      setErrorMessage(err?.message || 'Unable to load settings.');
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadSettings();
  }, [loadSettings]);

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.24, ease: 'easeOut' }}
      className="space-y-5"
    >
      {toast && (
        <div
          role="status"
          className="flex items-center justify-between gap-3 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-xs font-medium text-emerald-900 shadow-sm"
        >
          <span className="flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4 text-emerald-600" /> {toast}
          </span>
          <button
            type="button"
            onClick={() => setToast('')}
            className="font-semibold text-emerald-700 hover:text-emerald-900"
          >
            Dismiss
          </button>
        </div>
      )}

      <div>
        <div className="flex flex-wrap items-center gap-2.5">
          <h1 className="text-xl font-bold tracking-tight text-navy-900 sm:text-2xl">Settings</h1>
          <span className="inline-flex items-center gap-1 rounded-full border border-violet-200 bg-violet-50 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-violet-700">
            <Sparkles className="h-3 w-3" /> SIMULATED SETTINGS
          </span>
        </div>
        <p className="mt-1 text-sm text-silver-700">
          Manage your profile, workspace defaults, appearance preferences, notifications, and
          security overview.
        </p>
      </div>

      {errorMessage ? (
        <ErrorState
          title="Unable to load settings"
          description={errorMessage}
          onRetry={loadSettings}
        />
      ) : isLoading ? (
        <div className="surface-card">
          <TableSkeleton rows={5} />
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-12 items-start">
          {/* Left Settings Navigation */}
          <nav
            aria-label="Settings sections"
            className="surface-card p-2 lg:col-span-3 flex flex-row gap-1 overflow-x-auto lg:flex-col custom-scrollbar"
          >
            {SECTIONS.map((sec) => {
              const Icon = sec.icon;
              const active = activeSection === sec.id;
              return (
                <button
                  key={sec.id}
                  type="button"
                  onClick={() => setActiveSection(sec.id)}
                  className={cn(
                    'flex items-center gap-2.5 rounded-lg px-3 py-2.5 text-left text-xs font-semibold transition-colors whitespace-nowrap',
                    active
                      ? 'bg-violet-50 text-violet-700 ring-1 ring-violet-200/80'
                      : 'text-silver-700 hover:bg-silver-100 hover:text-navy-900'
                  )}
                >
                  <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                  {sec.label}
                </button>
              );
            })}
          </nav>

          {/* Active Settings Content */}
          <div className="lg:col-span-9 min-w-0">
            {activeSection === 'profile' && (
              <ProfileSettings
                initialData={profile}
                onSave={async (data) => {
                  const updated = await settingsService.updateProfileSettings(data);
                  setProfile(updated);
                  showToast('Profile settings saved (simulated).');
                }}
              />
            )}
            {activeSection === 'workspace' && (
              <WorkspaceSettings
                initialData={workspace}
                onSave={async (data) => {
                  const updated = await settingsService.updateWorkspaceSettings(data);
                  setWorkspace(updated);
                  showToast('Workspace settings saved (simulated).');
                }}
                onReset={() => showToast('Workspace changes reset.')}
              />
            )}
            {activeSection === 'appearance' && (
              <AppearanceSettings
                initialData={appearance}
                onSave={async (data) => {
                  const updated = await settingsService.updateAppearanceSettings(data);
                  setAppearance(updated);
                  showToast(`Saved appearance preference (${updated.theme}, ${updated.density}).`);
                }}
              />
            )}
            {activeSection === 'notifications' && (
              <NotificationSettings
                initialData={notifications}
                onSave={async (data) => {
                  const updated = await settingsService.updateNotificationSettings(data);
                  setNotifications(updated);
                  showToast('Notification preferences saved (mock only).');
                }}
                onReset={() => showToast('Notification preferences reset.')}
              />
            )}
            {activeSection === 'general' && (
              <GeneralSettings
                initialData={general}
                onSave={async (data) => {
                  const updated = await settingsService.updateGeneralSettings(data);
                  setGeneral(updated);
                  showToast('General preferences saved (simulated).');
                }}
              />
            )}
            {activeSection === 'security' && <SecuritySettings overview={security} />}
          </div>
        </div>
      )}
    </motion.div>
  );
}

export default SettingsPage;
