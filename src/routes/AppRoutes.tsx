import { useEffect } from 'react';
import { Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { LandingPage } from '../pages/public/LandingPage';
import { RegisterPage } from '../pages/public/RegisterPage';
import { LoginPage } from '../pages/public/LoginPage';
import { AdminLoginPage } from '../pages/public/AdminLoginPage';
import { StudentDashboard } from '../pages/student/StudentDashboard';
import { BookLaundryPage } from '../pages/student/BookLaundryPage';
import { QueuePage } from '../pages/student/QueuePage';
import { QrBookingPage } from '../pages/student/QrBookingPage';
import { TrackingPage } from '../pages/student/TrackingPage';
import { HistoryPage } from '../pages/student/HistoryPage';
import { NotificationsPage } from '../pages/student/NotificationsPage';
import { EcoImpactPage } from '../pages/student/EcoImpactPage';
import { AdminDashboard } from '../pages/admin/AdminDashboard';
import { StudentManagementPage } from '../pages/admin/StudentManagementPage';
import { SlotManagementPage } from '../pages/admin/SlotManagementPage';
import { BookingManagementPage } from '../pages/admin/BookingManagementPage';
import { QueueManagementPage } from '../pages/admin/QueueManagementPage';
import { ReportsPage } from '../pages/admin/ReportsPage';

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [pathname]);
  return null;
}

export function AppRoutes() {
  return (
    <>
      <ScrollToTop />
      <Routes>
        {/* Public Pages */}
        <Route path="/" element={<LandingPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/admin/login" element={<AdminLoginPage />} />

        {/* Student Portal */}
        <Route path="/student/dashboard" element={<StudentDashboard />} />
        <Route path="/student/book" element={<BookLaundryPage />} />
        <Route path="/student/queue" element={<QueuePage />} />
        <Route path="/student/qr" element={<QrBookingPage />} />
        <Route path="/student/tracking" element={<TrackingPage />} />
        <Route path="/student/history" element={<HistoryPage />} />
        <Route path="/student/notifications" element={<NotificationsPage />} />
        <Route path="/student/eco" element={<EcoImpactPage />} />

        {/* Admin Console */}
        <Route path="/admin/dashboard" element={<AdminDashboard />} />
        <Route path="/admin/students" element={<StudentManagementPage />} />
        <Route path="/admin/slots" element={<SlotManagementPage />} />
        <Route path="/admin/bookings" element={<BookingManagementPage />} />
        <Route path="/admin/queue" element={<QueueManagementPage />} />
        <Route path="/admin/reports" element={<ReportsPage />} />

        {/* Fallback */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </>
  );
}
