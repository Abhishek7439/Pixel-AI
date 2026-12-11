import { Link, useLocation } from 'react-router-dom';
import {
  LayoutDashboard,
  Eraser,
  Maximize2,
  Minimize2,
  SlidersHorizontal,
  RefreshCw,
  FolderOpen,
  CreditCard,
  User,
} from 'lucide-react';

const navGroups = [
  {
    title: 'Workspace',
    items: [
      { label: 'Dashboard', to: '/dashboard', icon: LayoutDashboard },
      { label: 'My Library', to: '/library', icon: FolderOpen },
    ],
  },
  {
    title: 'AI & Tools',
    items: [
      { label: 'Remove BG', to: '/editor/bg-remove', icon: Eraser },
      { label: 'Resize', to: '/editor/resize', icon: Maximize2 },
      { label: 'Compress', to: '/editor/compress', icon: Minimize2 },
      { label: 'Filters', to: '/editor/filter', icon: SlidersHorizontal },
      { label: 'Convert', to: '/editor/convert', icon: RefreshCw },
    ],
  },
  {
    title: 'Account',
    items: [
      { label: 'Billing', to: '/billing', icon: CreditCard },
      { label: 'Profile', to: '/profile', icon: User },
    ],
  },
];

export default function Sidebar({ className = '' }) {
  const location = useLocation();

  return (
    <aside
      className={`sticky top-[var(--navbar-h)] hidden h-[calc(100dvh-var(--navbar-h))] w-64 shrink-0 overflow-y-auto border-r border-white/[0.08] bg-surface-container-low/80 p-4 backdrop-blur-xl lg:block ${className}`}
    >
      <div className="flex flex-col gap-6">
        {navGroups.map((group) => (
          <div key={group.title}>
            <p className="mb-2 px-3 text-label-sm uppercase tracking-wider text-on-surface-variant">
              {group.title}
            </p>
            <nav className="flex flex-col gap-1">
              {group.items.map((item) => {
                const Icon = item.icon;
                const active = location.pathname === item.to;
                return (
                  <Link
                    key={item.to}
                    to={item.to}
                    className={`flex items-center gap-3 rounded-md px-3 py-2.5 text-body-md font-medium transition-all duration-150 ${
                      active
                        ? 'bg-primary/20 text-white shadow-glow border border-primary/40'
                        : 'text-on-surface-variant hover:bg-surface-container-high hover:text-white border border-transparent'
                    }`}
                  >
                    <Icon className={`h-4 w-4 ${active ? 'text-gradient-cyan' : 'text-on-surface-variant'}`} />
                    <span>{item.label}</span>
                  </Link>
                );
              })}
            </nav>
          </div>
        ))}
      </div>
    </aside>
  );
}
