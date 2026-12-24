import { Link, useLocation } from 'react-router-dom';
import { ChevronRight, Home } from 'lucide-react';
import { ALL_NAV_ITEMS } from '@/utils/navigation';

export function Breadcrumbs() {
  const { pathname } = useLocation();
  const activeItem = ALL_NAV_ITEMS.find((item) =>
    item.path === '/' ? pathname === '/' : pathname.startsWith(item.path)
  );

  return (
    <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-xs text-silver-700">
      <Link
        to="/"
        className="inline-flex items-center gap-1 rounded px-1 py-0.5 text-silver-600 transition-colors hover:bg-silver-200/60 hover:text-navy-900"
      >
        <Home className="h-3.5 w-3.5" aria-hidden="true" />
        <span className="hidden sm:inline">APIGUARD</span>
      </Link>

      {activeItem && activeItem.path !== '/' && (
        <>
          <ChevronRight className="h-3.5 w-3.5 text-silver-400" aria-hidden="true" />
          <span className="hidden sm:inline text-silver-600">{activeItem.section}</span>
          <ChevronRight
            className="hidden sm:inline h-3.5 w-3.5 text-silver-400"
            aria-hidden="true"
          />
          <span className="font-semibold text-navy-900" aria-current="page">
            {activeItem.label}
          </span>
        </>
      )}

      {(!activeItem || activeItem.path === '/') && (
        <>
          <ChevronRight className="h-3.5 w-3.5 text-silver-400" aria-hidden="true" />
          <span className="font-semibold text-navy-900" aria-current="page">
            Dashboard
          </span>
        </>
      )}
    </nav>
  );
}

export default Breadcrumbs;
