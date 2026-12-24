import { NavLink } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  LayoutDashboard,
  Compass,
  Database,
  FlaskConical,
  Activity,
  AlertTriangle,
  BarChart3,
  FileBarChart2,
  Users,
  Settings,
  PanelLeftClose,
  PanelLeftOpen,
  X,
} from 'lucide-react';
import { BrandLogo } from './BrandLogo';
import { NAV_SECTIONS } from '@/utils/navigation';
import { useApp } from '@/context/AppContext';
import { cn } from '@/utils/cn';

const ICON_MAP = {
  LayoutDashboard,
  Compass,
  Database,
  FlaskConical,
  Activity,
  AlertTriangle,
  BarChart3,
  FileBarChart2,
  Users,
  Settings,
};

function SidebarContent({ collapsed, onNavigate, showClose = false, onClose }) {
  const { activeWorkspace } = useApp();

  return (
    <div className="flex h-full flex-col brand-gradient text-silver-200">
      {/* Brand Header */}
      <div
        className={cn(
          'flex h-16 shrink-0 items-center border-b border-white/10',
          collapsed ? 'justify-center px-2' : 'justify-between px-4'
        )}
      >
        <BrandLogo collapsed={collapsed} tone="light" />
        {showClose && (
          <button
            type="button"
            onClick={onClose}
            aria-label="Close navigation menu"
            className="rounded-lg p-1.5 text-silver-400 hover:bg-white/10 hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        )}
      </div>

      {/* Navigation Sections */}
      <nav
        aria-label="Primary navigation"
        className="flex-1 overflow-y-auto px-3 py-4 space-y-5 custom-scrollbar"
      >
        {NAV_SECTIONS.map((section) => (
          <div key={section.label}>
            {!collapsed && (
              <div className="mb-2 px-3 text-[10px] font-semibold uppercase tracking-[0.12em] text-silver-400/75">
                {section.label}
              </div>
            )}
            <ul className="space-y-1">
              {section.items.map((item) => {
                const Icon = ICON_MAP[item.icon] || LayoutDashboard;
                return (
                  <li key={item.id}>
                    <NavLink
                      to={item.path}
                      end={item.path === '/'}
                      onClick={onNavigate}
                      title={collapsed ? item.label : undefined}
                      className={({ isActive }) =>
                        cn(
                          'group relative flex items-center rounded-[10px] text-[13px] font-medium transition-all duration-150',
                          collapsed ? 'justify-center p-2.5' : 'gap-3 px-3 py-2.5',
                          isActive
                            ? 'bg-violet-600/25 text-white ring-1 ring-violet-400/35 shadow-sm'
                            : 'text-silver-300 hover:bg-white/8 hover:text-white'
                        )
                      }
                    >
                      {({ isActive }) => (
                        <>
                          {isActive && (
                            <span
                              className="absolute left-0 top-1/2 h-5 w-1 -translate-y-1/2 rounded-r-full bg-violet-400"
                              aria-hidden="true"
                            />
                          )}
                          <Icon
                            className={cn(
                              'h-[18px] w-[18px] shrink-0 transition-colors',
                              isActive
                                ? 'text-violet-300'
                                : 'text-silver-400 group-hover:text-white'
                            )}
                            aria-hidden="true"
                          />
                          {!collapsed && (
                            <>
                              <span className="flex-1 truncate">{item.label}</span>
                              {item.badge && (
                                <span className="inline-flex h-5 min-w-[20px] items-center justify-center rounded-full bg-rose-500/20 px-1.5 text-[10px] font-semibold text-rose-300 ring-1 ring-rose-400/30 tabular-nums">
                                  {item.badge}
                                </span>
                              )}
                            </>
                          )}
                        </>
                      )}
                    </NavLink>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </nav>

      {/* Workspace Status Footer */}
      <div className="shrink-0 border-t border-white/10 p-3">
        {collapsed ? (
          <div
            title={`${activeWorkspace.name} (${activeWorkspace.environment})`}
            className="mx-auto flex h-9 w-9 items-center justify-center rounded-xl bg-white/5 ring-1 ring-white/10"
          >
            <span className="h-2.5 w-2.5 rounded-full bg-emerald-400" aria-hidden="true" />
          </div>
        ) : (
          <div className="rounded-xl bg-white/5 p-3 ring-1 ring-white/10">
            <div className="flex items-center justify-between gap-2">
              <span className="flex items-center gap-1.5 text-[11px] font-medium text-emerald-300">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" aria-hidden="true" />
                System Operational
              </span>
              <span className="rounded bg-white/10 px-1.5 py-0.5 font-mono text-[10px] text-silver-300">
                Phase 1
              </span>
            </div>
            <p className="mt-1.5 truncate text-xs font-medium text-white">
              {activeWorkspace.name}
            </p>
            <p className="mt-0.5 text-[11px] text-silver-400">
              {activeWorkspace.apiCount} APIs · {activeWorkspace.region}
            </p>
          </div>
        )}
      </div>
    </div>
  );
}

export function Sidebar() {
  const { sidebarCollapsed, toggleSidebar, mobileNavOpen, setMobileNavOpen } = useApp();

  return (
    <>
      {/* Desktop Collapsible Sidebar */}
      <aside
        className={cn(
          'relative hidden lg:flex lg:flex-col lg:shrink-0 transition-[width] duration-200 ease-out border-r border-navy-800/80',
          sidebarCollapsed ? 'lg:w-[76px]' : 'lg:w-[260px]'
        )}
      >
        <div className="sticky top-0 h-screen w-full">
          <SidebarContent collapsed={sidebarCollapsed} />
        </div>

        {/* Floating Collapse Toggle */}
        <button
          type="button"
          onClick={toggleSidebar}
          aria-label={sidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          title={sidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          className="fixed bottom-5 z-30 hidden lg:flex h-8 w-8 items-center justify-center rounded-full border border-silver-200 bg-white text-navy-800 shadow-card hover:border-violet-300 hover:text-violet-700 transition-all duration-200"
          style={{ left: sidebarCollapsed ? '60px' : '244px' }}
        >
          {sidebarCollapsed ? (
            <PanelLeftOpen className="h-4 w-4" />
          ) : (
            <PanelLeftClose className="h-4 w-4" />
          )}
        </button>
      </aside>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {mobileNavOpen && (
          <div className="fixed inset-0 z-50 flex lg:hidden">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.16 }}
              onClick={() => setMobileNavOpen(false)}
              className="fixed inset-0 bg-navy-950/60 backdrop-blur-[2px]"
            />
            <motion.aside
              initial={{ x: -280 }}
              animate={{ x: 0 }}
              exit={{ x: -280 }}
              transition={{ duration: 0.22, ease: 'easeOut' }}
              className="relative z-10 h-full w-[272px] max-w-[85vw] shadow-2xl"
            >
              <SidebarContent
                collapsed={false}
                showClose
                onClose={() => setMobileNavOpen(false)}
                onNavigate={() => setMobileNavOpen(false)}
              />
            </motion.aside>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}

export default Sidebar;
