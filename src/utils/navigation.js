/**
 * Central navigation definition for APIGUARD sidebar, breadcrumbs, and routes.
 * Single source of truth so sidebar links, mobile drawer, and routes stay in sync.
 */
export const NAV_SECTIONS = [
  {
    label: 'Overview',
    items: [
      { id: 'dashboard', label: 'Dashboard', path: '/', icon: 'LayoutDashboard' },
      { id: 'explorer', label: 'API Explorer', path: '/explorer', icon: 'Compass' },
      { id: 'registry', label: 'API Registry', path: '/registry', icon: 'Database' },
    ],
  },
  {
    label: 'Quality & Reliability',
    items: [
      { id: 'testing', label: 'Test Management', path: '/testing', icon: 'FlaskConical' },
      { id: 'monitoring', label: 'Monitoring', path: '/monitoring', icon: 'Activity' },
      {
        id: 'incidents',
        label: 'Incidents',
        path: '/incidents',
        icon: 'AlertTriangle',
        badge: '3',
      },
    ],
  },
  {
    label: 'Insights',
    items: [
      { id: 'analytics', label: 'Performance Analytics', path: '/analytics', icon: 'BarChart3' },
      { id: 'reports', label: 'Reports', path: '/reports', icon: 'FileBarChart2' },
    ],
  },
  {
    label: 'Administration',
    items: [
      { id: 'team', label: 'Team Management', path: '/team', icon: 'Users' },
      { id: 'settings', label: 'Settings', path: '/settings', icon: 'Settings' },
    ],
  },
];

export const ALL_NAV_ITEMS = NAV_SECTIONS.flatMap((section) =>
  section.items.map((item) => ({ ...item, section: section.label }))
);
