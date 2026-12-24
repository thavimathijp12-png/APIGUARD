import { createContext, useContext, useState, useEffect, useCallback, useMemo } from 'react';
import { MOCK_WORKSPACES, MOCK_USER, MOCK_NOTIFICATIONS } from '@/data/shellData';

const AppContext = createContext(null);

export function AppProvider({ children }) {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [activeWorkspaceId, setActiveWorkspaceId] = useState(() => {
    try {
      return localStorage.getItem('apiguardian_workspace_id') || MOCK_WORKSPACES[0].id;
    } catch {
      return MOCK_WORKSPACES[0].id;
    }
  });
  const [globalSearch, setGlobalSearch] = useState('');
  const [notifications, setNotifications] = useState(MOCK_NOTIFICATIONS);

  useEffect(() => {
    try {
      localStorage.setItem('apiguardian_workspace_id', activeWorkspaceId);
    } catch {
      // Ignore storage access errors in restricted browsers
    }
  }, [activeWorkspaceId]);

  const activeWorkspace = useMemo(
    () => MOCK_WORKSPACES.find((w) => w.id === activeWorkspaceId) || MOCK_WORKSPACES[0],
    [activeWorkspaceId]
  );

  const unreadCount = useMemo(
    () => notifications.filter((n) => !n.read).length,
    [notifications]
  );

  const markNotificationRead = useCallback((id) => {
    setNotifications((prev) =>
      prev.map((item) => (item.id === id ? { ...item, read: true } : item))
    );
  }, []);

  const markAllNotificationsRead = useCallback(() => {
    setNotifications((prev) => prev.map((item) => ({ ...item, read: true })));
  }, []);

  const toggleSidebar = useCallback(() => {
    setSidebarCollapsed((prev) => !prev);
  }, []);

  const value = useMemo(
    () => ({
      sidebarCollapsed,
      setSidebarCollapsed,
      toggleSidebar,
      mobileNavOpen,
      setMobileNavOpen,
      workspaces: MOCK_WORKSPACES,
      activeWorkspace,
      setActiveWorkspaceId,
      user: MOCK_USER,
      globalSearch,
      setGlobalSearch,
      notifications,
      unreadCount,
      markNotificationRead,
      markAllNotificationsRead,
    }),
    [
      sidebarCollapsed,
      toggleSidebar,
      mobileNavOpen,
      activeWorkspace,
      globalSearch,
      notifications,
      unreadCount,
      markNotificationRead,
      markAllNotificationsRead,
    ]
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return ctx;
}
