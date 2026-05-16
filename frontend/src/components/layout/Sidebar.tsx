import { NavLink } from 'react-router-dom';
import { LayoutDashboard, Users, X } from 'lucide-react';
import { clsx } from 'clsx';

interface SidebarProps {
  isOpen: boolean;
  onClose: () => void;
}

const navItems = [
  { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/dashboard/leads', label: 'Leads', icon: Users, end: false },
];

function NavItems({ onNavigate }: { onNavigate?: () => void }): JSX.Element {
  return (
    <nav className="flex flex-col gap-1 px-3">
      {navItems.map(({ to, label, icon: Icon, end }) => (
        <NavLink
          key={to}
          to={to}
          end={end}
          onClick={onNavigate}
          className={({ isActive }) =>
            clsx(
              'flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition',
              isActive
                ? 'bg-brand-600 text-white shadow-sm'
                : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800',
            )
          }
        >
          <Icon className="h-5 w-5 shrink-0" />
          {label}
        </NavLink>
      ))}
    </nav>
  );
}

function Brand(): JSX.Element {
  return (
    <div className="flex items-center gap-2.5 px-5 py-5">
      <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-600 text-lg font-bold text-white">
        G
      </div>
      <div>
        <p className="text-sm font-bold leading-tight text-slate-900 dark:text-white">GigFlow</p>
        <p className="text-xs text-slate-500 dark:text-slate-400">Leads Dashboard</p>
      </div>
    </div>
  );
}

export function Sidebar({ isOpen, onClose }: SidebarProps): JSX.Element {
  return (
    <>
      {/* Desktop: persistent sidebar */}
      <aside className="hidden w-64 shrink-0 border-r border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900 lg:flex lg:flex-col">
        <Brand />
        <NavItems />
      </aside>

      {/* Mobile / tablet: slide-over drawer */}
      <div
        className={clsx(
          'fixed inset-0 z-40 lg:hidden',
          isOpen ? 'pointer-events-auto' : 'pointer-events-none',
        )}
      >
        <div
          className={clsx(
            'absolute inset-0 bg-slate-900/50 backdrop-blur-sm transition-opacity',
            isOpen ? 'opacity-100' : 'opacity-0',
          )}
          onClick={onClose}
          aria-hidden
        />
        <aside
          className={clsx(
            'absolute left-0 top-0 flex h-full w-72 max-w-[80vw] flex-col border-r border-slate-200 bg-white shadow-xl transition-transform duration-300 dark:border-slate-800 dark:bg-slate-900',
            isOpen ? 'translate-x-0' : '-translate-x-full',
          )}
        >
          <div className="flex items-center justify-between">
            <Brand />
            <button
              onClick={onClose}
              aria-label="Close menu"
              className="mr-3 rounded-lg p-2 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
          <NavItems onNavigate={onClose} />
        </aside>
      </div>
    </>
  );
}
