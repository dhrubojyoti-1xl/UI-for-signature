import { useState, useEffect } from 'react';
import { Outlet, NavLink, useLocation, Navigate } from 'react-router-dom';
import { useAppSelector, useAppDispatch } from '@/store';
import { toggleSidebar, collapseSidebar } from '@/store/slices/uiSlice';
import { logout as logoutUser } from '@/store/slices/authSlice';
import { useTheme } from '@/hooks/useTheme';
import { cn, getInitials } from '@/lib/utils';
import {
  LayoutDashboard,
  PenTool,
  LayoutTemplate,
  Users,
  Building2,
  Calendar,
  Image,
  BarChart3,
  CreditCard,
  Bell,
  Settings,
  HelpCircle,
  Shield,
  Menu,
  X,
  ChevronLeft,
  ChevronRight,
  Search,
  Sun,
  Moon,
  Monitor,
  LogOut,
  Mail,
  User,
} from 'lucide-react';

interface NavItem {
  label: string;
  path: string;
  icon: React.ElementType;
  roles?: string[];
  badge?: number;
}

interface NavGroup {
  label: string;
  items: NavItem[];
}

const navigation: NavGroup[] = [
  {
    label: 'Overview',
    items: [
      { label: 'Dashboard', path: '/app', icon: LayoutDashboard },
    ],
  },
  {
    label: 'Signatures',
    items: [
      { label: 'My Signatures', path: '/app/signatures', icon: PenTool },
      { label: 'Templates', path: '/app/templates', icon: LayoutTemplate },
      { label: 'Assets', path: '/app/assets', icon: Image },
    ],
  },
  {
    label: 'Management',
    items: [
      { label: 'Users', path: '/app/users', icon: Users, roles: ['super_admin', 'company_admin', 'manager'] },
      { label: 'Company', path: '/app/company', icon: Building2, roles: ['super_admin', 'company_admin'] },
      { label: 'Schedules', path: '/app/schedules', icon: Calendar, roles: ['super_admin', 'company_admin', 'manager'] },
    ],
  },
  {
    label: 'Insights',
    items: [
      { label: 'Analytics', path: '/app/analytics', icon: BarChart3, roles: ['super_admin', 'company_admin', 'manager'] },
    ],
  },
  {
    label: 'Account',
    items: [
      { label: 'Billing', path: '/app/billing', icon: CreditCard, roles: ['super_admin', 'company_admin'] },
      { label: 'Notifications', path: '/app/notifications', icon: Bell },
      { label: 'Support', path: '/app/support', icon: HelpCircle },
    ],
  },
  {
    label: 'Platform',
    items: [
      { label: 'Administration', path: '/app/admin', icon: Shield, roles: ['super_admin'] },
    ],
  },
];

export default function AppLayout() {
  const dispatch = useAppDispatch();
  const location = useLocation();
  const { user, isAuthenticated, isLoading } = useAppSelector((state) => state.auth);
  const { sidebarOpen, sidebarCollapsed } = useAppSelector((state) => state.ui);
  const { theme, setTheme } = useTheme();
  const [userMenuOpen, setUserMenuOpen] = useState(false);

  useEffect(() => {
    if (sidebarOpen && window.innerWidth < 1024) {
      dispatch(toggleSidebar());
    }
  }, [location.pathname]);

  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[var(--bg-primary)]">
        <div className="flex flex-col items-center gap-4">
          <div className="h-10 w-10 animate-spin rounded-full border-2 border-[var(--border-primary)] border-t-[var(--color-brand-600)]" />
          <p className="text-sm text-[var(--text-tertiary)]">Loading...</p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  const filteredNav = navigation
    .map((group) => ({
      ...group,
      items: group.items.filter(
        (item) => !item.roles || (user && item.roles.includes(user.role))
      ),
    }))
    .filter((group) => group.items.length > 0);

  const themeIcons = { light: Sun, dark: Moon, system: Monitor };
  const nextTheme = { light: 'dark' as const, dark: 'system' as const, system: 'light' as const };
  const ThemeIcon = themeIcons[theme];

  return (
    <div className="flex h-screen overflow-hidden bg-[var(--bg-secondary)]">
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-[var(--z-overlay)] bg-black/50 lg:hidden"
          onClick={() => dispatch(toggleSidebar())}
        />
      )}

      <aside
        className={cn(
          'fixed inset-y-0 left-0 z-[var(--z-overlay)] flex flex-col bg-[var(--sidebar-bg)] transition-all duration-300 lg:relative lg:z-auto',
          sidebarCollapsed ? 'w-[68px]' : 'w-64',
          sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        )}
      >
        <div className={cn(
          'flex h-16 items-center border-b border-[var(--sidebar-border)]',
          sidebarCollapsed ? 'justify-center px-2' : 'justify-between px-5'
        )}>
          {!sidebarCollapsed && (
            <div className="flex items-center gap-2.5">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[var(--color-brand-600)]">
                <Mail className="h-4 w-4 text-white" />
              </div>
              <span className="text-[15px] font-semibold text-[var(--sidebar-text-active)]">
                SignaturePro
              </span>
            </div>
          )}
          {sidebarCollapsed && (
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[var(--color-brand-600)]">
              <Mail className="h-4 w-4 text-white" />
            </div>
          )}
          <button
            onClick={() => dispatch(toggleSidebar())}
            className="flex h-7 w-7 items-center justify-center rounded-md text-[var(--sidebar-text)] hover:bg-[var(--sidebar-hover)] hover:text-[var(--sidebar-text-active)] lg:hidden"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto scrollbar-thin py-4">
          {filteredNav.map((group) => (
            <div key={group.label} className="mb-2">
              {!sidebarCollapsed && (
                <div className="mb-1 px-5 py-1.5">
                  <span className="text-[11px] font-medium uppercase tracking-wider text-[var(--sidebar-text)]/50">
                    {group.label}
                  </span>
                </div>
              )}
              {group.items.map((item) => {
                const Icon = item.icon;
                const isActive =
                  item.path === '/app'
                    ? location.pathname === '/app'
                    : location.pathname.startsWith(item.path);

                return (
                  <NavLink
                    key={item.path}
                    to={item.path}
                    className={cn(
                      'group mx-2 mb-0.5 flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors',
                      isActive
                        ? 'bg-[var(--sidebar-active)] text-[var(--sidebar-text-active)]'
                        : 'text-[var(--sidebar-text)] hover:bg-[var(--sidebar-hover)] hover:text-[var(--sidebar-text-active)]',
                      sidebarCollapsed && 'justify-center px-2'
                    )}
                    title={sidebarCollapsed ? item.label : undefined}
                  >
                    <Icon className={cn('h-[18px] w-[18px] shrink-0', isActive && 'text-[var(--color-brand-400)]')} />
                    {!sidebarCollapsed && <span>{item.label}</span>}
                    {!sidebarCollapsed && item.badge && item.badge > 0 && (
                      <span className="ml-auto flex h-5 min-w-5 items-center justify-center rounded-full bg-[var(--color-brand-600)] px-1.5 text-[10px] font-semibold text-white">
                        {item.badge}
                      </span>
                    )}
                  </NavLink>
                );
              })}
            </div>
          ))}
        </nav>

        <div className={cn(
          'border-t border-[var(--sidebar-border)] p-3',
          sidebarCollapsed && 'flex flex-col items-center'
        )}>
          <button
            onClick={() => dispatch(collapseSidebar())}
            className="hidden lg:flex h-8 w-8 items-center justify-center rounded-md text-[var(--sidebar-text)] hover:bg-[var(--sidebar-hover)] hover:text-[var(--sidebar-text-active)] transition-colors"
            title={sidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          >
            {sidebarCollapsed ? <ChevronRight className="h-4 w-4" /> : <ChevronLeft className="h-4 w-4" />}
          </button>
        </div>
      </aside>

      <div className="flex flex-1 flex-col overflow-hidden">
        <header className="flex h-16 shrink-0 items-center justify-between border-b border-[var(--border-primary)] bg-[var(--bg-primary)] px-4 lg:px-6">
          <div className="flex items-center gap-3">
            <button
              onClick={() => dispatch(toggleSidebar())}
              className="flex h-9 w-9 items-center justify-center rounded-lg text-[var(--text-secondary)] hover:bg-[var(--bg-tertiary)] hover:text-[var(--text-primary)] lg:hidden"
            >
              <Menu className="h-5 w-5" />
            </button>

            <div className="hidden sm:flex items-center gap-2 rounded-lg bg-[var(--bg-secondary)] px-3 py-2 text-sm text-[var(--text-tertiary)] w-72">
              <Search className="h-4 w-4" />
              <span>Search... ⌘K</span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setTheme(nextTheme[theme])}
              className="flex h-9 w-9 items-center justify-center rounded-lg text-[var(--text-secondary)] hover:bg-[var(--bg-tertiary)] hover:text-[var(--text-primary)] transition-colors"
              title={`Theme: ${theme}`}
            >
              <ThemeIcon className="h-[18px] w-[18px]" />
            </button>

            <NavLink
              to="/app/notifications"
              className="relative flex h-9 w-9 items-center justify-center rounded-lg text-[var(--text-secondary)] hover:bg-[var(--bg-tertiary)] hover:text-[var(--text-primary)] transition-colors"
            >
              <Bell className="h-[18px] w-[18px]" />
            </NavLink>

            <div className="relative ml-1">
              <button
                onClick={() => setUserMenuOpen(!userMenuOpen)}
                className="flex items-center gap-2.5 rounded-lg p-1.5 hover:bg-[var(--bg-tertiary)] transition-colors"
              >
                <div className="flex h-8 w-8 items-center justify-center rounded-full bg-[var(--color-brand-600)] text-xs font-semibold text-white">
                  {user ? getInitials(`${user.firstName} ${user.lastName}`) : 'U'}
                </div>
                <div className="hidden md:block text-left">
                  <p className="text-sm font-medium text-[var(--text-primary)] leading-tight">
                    {user ? `${user.firstName} ${user.lastName}` : 'User'}
                  </p>
                  <p className="text-xs text-[var(--text-tertiary)] leading-tight">
                    {user?.email}
                  </p>
                </div>
              </button>

              {userMenuOpen && (
                <>
                  <div className="fixed inset-0 z-[var(--z-dropdown)]" onClick={() => setUserMenuOpen(false)} />
                  <div className="absolute right-0 top-full z-[var(--z-dropdown)] mt-1.5 w-56 rounded-xl border border-[var(--border-primary)] bg-[var(--surface-primary)] p-1.5 shadow-lg">
                    <NavLink
                      to="/app/settings"
                      className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm text-[var(--text-secondary)] hover:bg-[var(--bg-tertiary)] hover:text-[var(--text-primary)]"
                      onClick={() => setUserMenuOpen(false)}
                    >
                      <Settings className="h-4 w-4" />
                      Settings
                    </NavLink>
                    <NavLink
                      to="/app/profile"
                      className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm text-[var(--text-secondary)] hover:bg-[var(--bg-tertiary)] hover:text-[var(--text-primary)]"
                      onClick={() => setUserMenuOpen(false)}
                    >
                      <User className="h-4 w-4" />
                      Profile
                    </NavLink>
                    <div className="my-1 border-t border-[var(--border-primary)]" />
                    <button
                      onClick={() => {
                        setUserMenuOpen(false);
                        dispatch(logoutUser());
                      }}
                      className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-sm text-[var(--color-danger-600)] hover:bg-[var(--color-danger-50)]"
                    >
                      <LogOut className="h-4 w-4" />
                      Sign out
                    </button>
                  </div>
                </>
              )}
            </div>
          </div>
        </header>

        <main className="flex-1 overflow-y-auto scrollbar-thin">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
