import { useState, type ReactNode } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import {
  Bell,
  CalendarPlus,
  ClipboardList,
  History,
  LayoutDashboard,
  Leaf,
  ListOrdered,
  LogOut,
  Menu,
  QrCode,
  Route,
  SlidersHorizontal,
  Users,
  BarChart3,
  X,
  RotateCcw,
} from 'lucide-react';
import { BrandMark } from '../components/BrandMark';
import { useApp } from '../hooks/useApp';

interface DashboardLayoutProps {
  role: 'student' | 'admin';
  pageTitle: string;
  sectionLabel?: string;
  children: ReactNode;
}

const STUDENT_NAV = [
  { to: '/student/dashboard', label: 'Overview', icon: LayoutDashboard },
  { to: '/student/book', label: 'Book Laundry', icon: CalendarPlus },
  { to: '/student/queue', label: 'Smart Queue', icon: ListOrdered },
  { to: '/student/qr', label: 'QR Quick Check-In', icon: QrCode },
  { to: '/student/tracking', label: 'Live Tracking', icon: Route },
  { to: '/student/history', label: 'Booking History', icon: History },
  { to: '/student/notifications', label: 'Notifications', icon: Bell },
  { to: '/student/eco', label: 'Eco Impact', icon: Leaf },
];

const ADMIN_NAV = [
  { to: '/admin/dashboard', label: 'Overview', icon: LayoutDashboard },
  { to: '/admin/bookings', label: 'Bookings', icon: ClipboardList },
  { to: '/admin/queue', label: 'Queue Control', icon: ListOrdered },
  { to: '/admin/slots', label: 'Slot Manager', icon: SlidersHorizontal },
  { to: '/admin/students', label: 'Students', icon: Users },
  { to: '/admin/reports', label: 'Reports', icon: BarChart3 },
];

export function DashboardLayout({
  role,
  pageTitle,
  sectionLabel,
  children,
}: DashboardLayoutProps) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { currentUser, logout, notifications, resetDemoData } = useApp();
  const navigate = useNavigate();

  const navItems = role === 'student' ? STUDENT_NAV : ADMIN_NAV;
  const unreadCount = notifications.filter(
    (n) => !n.read && (n.recipientRole === role || n.recipientRole === 'all')
  ).length;

  const initials = (currentUser?.fullName || (role === 'student' ? 'Ananya Nair' : 'Meera Krishnan'))
    .split(' ')
    .map((p) => p[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const sidebarContent = (
    <div className="flex h-full flex-col bg-[#164E42] text-[#E8E8D8]">
      <div className="flex h-18 items-center justify-between px-5 border-b border-white/10">
        <Link
          to={role === 'student' ? '/student/dashboard' : '/admin/dashboard'}
          onClick={() => setSidebarOpen(false)}
          className="whitespace-nowrap shrink-0"
        >
          <BrandMark inverted size="md" />
        </Link>
        <button
          type="button"
          onClick={() => setSidebarOpen(false)}
          aria-label="Close sidebar"
          className="lg:hidden flex h-9 w-9 items-center justify-center rounded-lg text-[#CFE0D8] hover:bg-white/10 cursor-pointer"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      <div className="px-5 pt-5 pb-2">
        <p className="text-[11px] font-medium tracking-wide text-[#9FC0B2]">
          {role === 'student' ? 'Student workspace' : 'Warden console'}
        </p>
      </div>

      <nav className="flex-1 space-y-1 overflow-y-auto px-3 pb-4" aria-label="Dashboard navigation">
        {navItems.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              onClick={() => setSidebarOpen(false)}
              className={({ isActive }) =>
                `flex items-center justify-between rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors whitespace-nowrap ${
                  isActive
                    ? 'bg-[#E8E8D8] text-[#164E42]'
                    : 'text-[#DCE8E2] hover:bg-white/10 hover:text-white'
                }`
              }
            >
              <span className="flex items-center gap-3 min-w-0">
                <Icon className="h-4.5 w-4.5 shrink-0" strokeWidth={1.8} />
                <span className="truncate">{item.label}</span>
              </span>
              {item.to === '/student/notifications' && unreadCount > 0 && (
                <span className="ml-2 font-mono text-xs font-semibold tabular-nums text-[#F2B880]">
                  {unreadCount}
                </span>
              )}
            </NavLink>
          );
        })}
      </nav>

      <div className="border-t border-white/10 p-4 space-y-3">
        <div className="flex items-center gap-3 rounded-xl bg-white/8 p-3">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#F2B880] text-xs font-bold text-[#253B35]">
            {initials}
          </div>
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-semibold text-white">
              {currentUser?.fullName || (role === 'student' ? 'Ananya Nair' : 'Meera Krishnan')}
            </p>
            <p className="truncate text-xs text-[#BDD5CA]">
              {role === 'student'
                ? `${currentUser?.hostelBlock || 'Cedar Block'} · ${currentUser?.roomNumber || 'C-314'}`
                : 'Residence Operations'}
            </p>
          </div>
        </div>

        <div className="flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={resetDemoData}
            className="flex flex-1 items-center justify-center gap-1.5 rounded-lg border border-white/15 px-3 py-2 text-xs font-medium text-[#DCE8E2] hover:bg-white/10 transition-colors whitespace-nowrap cursor-pointer"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>Reset Demo</span>
          </button>
          <button
            type="button"
            onClick={handleLogout}
            className="flex flex-1 items-center justify-center gap-1.5 rounded-lg bg-white/10 px-3 py-2 text-xs font-medium text-white hover:bg-white/20 transition-colors whitespace-nowrap cursor-pointer"
          >
            <LogOut className="h-3.5 w-3.5" />
            <span>Sign Out</span>
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex bg-[#F6F6F0] text-[#253B35]">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:fixed lg:inset-y-0 lg:left-0 lg:flex lg:w-64 lg:flex-col z-30">
        {sidebarContent}
      </aside>

      {/* Mobile Sidebar Drawer */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-[#253B35]/40 backdrop-blur-[1px]"
            onClick={() => setSidebarOpen(false)}
          />
          <div className="relative flex w-68 max-w-[82vw] flex-col z-10">{sidebarContent}</div>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex flex-1 flex-col lg:pl-64 min-w-0">
        <header className="sticky top-0 z-20 flex h-18 items-center justify-between gap-4 border-b border-[#DCE1DA] bg-[#F6F6F0]/95 px-5 backdrop-blur-md lg:px-8">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open navigation"
              className="lg:hidden flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#DCE1DA] bg-white text-[#253B35] cursor-pointer"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div className="min-w-0">
              <div className="flex items-center gap-2 text-xs text-[#526861]">
                <span>{role === 'student' ? 'Student' : 'Admin'}</span>
                <span aria-hidden="true">/</span>
                <span className="truncate">{sectionLabel || pageTitle}</span>
              </div>
              <h1 className="truncate font-display text-lg font-semibold text-[#253B35] sm:text-xl">
                {pageTitle}
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            {role === 'student' ? (
              <>
                <Link
                  to="/student/notifications"
                  aria-label={`Notifications (${unreadCount} unread)`}
                  className="relative flex h-10 w-10 items-center justify-center rounded-xl border border-[#DCE1DA] bg-white text-[#253B35] hover:border-[#75A995] transition-colors"
                >
                  <Bell className="h-4.5 w-4.5" strokeWidth={1.8} />
                  {unreadCount > 0 && (
                    <span className="absolute -top-1 -right-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-[#164E42] px-1 font-mono text-[10px] font-semibold text-white tabular-nums">
                      {unreadCount}
                    </span>
                  )}
                </Link>
                <Link
                  to="/student/book"
                  className="inline-flex items-center gap-2 rounded-xl bg-[#164E42] px-4 py-2.5 text-sm font-medium text-white hover:bg-[#103C33] transition-colors whitespace-nowrap shrink-0"
                >
                  <CalendarPlus className="h-4 w-4 shrink-0" />
                  <span className="hidden sm:inline">Book Slot</span>
                </Link>
              </>
            ) : (
              <Link
                to="/admin/slots"
                className="inline-flex items-center gap-2 rounded-xl bg-[#164E42] px-4 py-2.5 text-sm font-medium text-white hover:bg-[#103C33] transition-colors whitespace-nowrap shrink-0"
              >
                <SlidersHorizontal className="h-4 w-4 shrink-0" />
                <span className="hidden sm:inline">Manage Slots</span>
              </Link>
            )}
          </div>
        </header>

        <main className="flex-1 px-5 py-6 lg:px-8 lg:py-8 max-w-[1440px] w-full mx-auto animate-fade-in">
          {children}
        </main>
      </div>
    </div>
  );
}
