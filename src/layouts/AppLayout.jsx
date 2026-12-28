import { Outlet } from 'react-router-dom';
import { Sidebar } from '@/components/layout/Sidebar';
import { Topbar } from '@/components/layout/Topbar';
import { Breadcrumbs } from '@/components/layout/Breadcrumbs';
import { SearchInput } from '@/components/common';
import { useApp } from '@/context/AppContext';

export function AppLayout() {
  const { globalSearch, setGlobalSearch } = useApp();

  return (
    <div className="flex min-h-screen w-full bg-[#F4F6FB] text-navy-900">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-violet-600 focus:px-4 focus:py-2 focus:text-xs focus:font-semibold focus:text-white focus:shadow-lg"
      >
        Skip to main content
      </a>
      <Sidebar />

      <div className="flex min-w-0 flex-1 flex-col">
        <Topbar />

        {/* Mobile Global Search Row */}
        <div className="border-b border-silver-200/80 bg-white px-4 py-2.5 md:hidden">
          <SearchInput
            value={globalSearch}
            onChange={setGlobalSearch}
            placeholder="Search APIs, suites, incidents..."
            ariaLabel="Global search"
          />
        </div>

        {/* Main Scrollable Content */}
        <main
          id="main-content"
          tabIndex={-1}
          className="flex-1 px-4 py-5 sm:px-6 lg:px-8 focus:outline-none"
        >
          <div className="mx-auto max-w-[1440px] space-y-5">
            <Breadcrumbs />
            <Outlet />
          </div>
        </main>

        {/* Subtle Enterprise Footer */}
        <footer className="mt-auto border-t border-silver-200/70 bg-white/70 px-4 py-3 text-[11px] text-silver-600 sm:px-6 lg:px-8">
          <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-2">
            <span>
              <strong className="font-semibold text-navy-900">APIGUARD</strong> · API Quality &
              Monitoring Platform
            </span>
            <span className="tabular-nums">Frontend Workspace · Mock Data Mode</span>
          </div>
        </footer>
      </div>
    </div>
  );
}

export default AppLayout;
