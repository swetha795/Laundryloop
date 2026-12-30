import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, ShieldCheck, Eye, EyeOff } from 'lucide-react';
import { PublicLayout } from '../../layouts/PublicLayout';
import { useApp } from '../../hooks/useApp';
import { DEMO_ADMIN } from '../../data/mockData';

export function AdminLoginPage() {
  const { loginAsAdmin, pushToast } = useApp();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState<{ email?: string; password?: string }>({});

  const handleSubmit = async (e: FormEvent) => {
  e.preventDefault();

  const next: { email?: string; password?: string } = {};

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
    next.email = 'Enter a valid administrator email.';
  }

  if (password.length < 4) {
    next.password = 'Enter your administrator password.';
  }

  setErrors(next);
  if (Object.keys(next).length > 0) return;

  try {
    await loginAsAdmin(email, password);
    navigate('/admin/dashboard');
  } catch (error: any) {
    pushToast(
      'Admin login failed',
      error.response?.data?.message ||
        'Invalid administrator email or password.',
      'warning'
    );
  }
};
  const handleFillDemo = () => {
    setEmail(DEMO_ADMIN.email);
    setPassword('warden123');
    setErrors({});
  };

  return (
    <PublicLayout>
      <div className="mx-auto max-w-xl px-6 py-14 lg:py-20">
        <div className="rounded-3xl border border-[#DCE1DA] bg-white p-8 sm:p-10">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#164E42] text-[#F2B880]">
            <ShieldCheck className="h-6 w-6" strokeWidth={1.8} />
          </div>
          <p className="mt-5 text-sm font-medium text-[#4E806E]">Administration</p>
          <h1 className="mt-1 font-display text-3xl font-bold text-[#164E42]">
            Warden &amp; Operations Login
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-[#526861]">
            Separate console for hostel wardens and laundry room coordinators to manage
            students, slots, active queues, and reports.
          </p>

          <div className="mt-6 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#E5E9E3] bg-[#F6F6F0] px-4 py-3 text-xs text-[#526861]">
            <span>Demo credentials prepared for local preview.</span>
            <button
              type="button"
              onClick={handleFillDemo}
              className="font-semibold text-[#164E42] hover:underline whitespace-nowrap cursor-pointer"
            >
              Fill demo admin
            </button>
          </div>

          <form onSubmit={handleSubmit} className="mt-6 space-y-5" noValidate>
            <div>
              <label htmlFor="admin-email" className="block text-sm font-medium text-[#253B35]">
                Administrator email
              </label>
              <input
                id="admin-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="warden@laundryloop.edu"
                className={`mt-1.5 w-full rounded-xl border bg-white px-4 py-2.5 text-sm text-[#253B35] placeholder:text-[#869790] focus:border-[#164E42] focus:outline-none ${
                  errors.email ? 'border-[#963A3A]' : 'border-[#DCE1DA]'
                }`}
              />
              {errors.email && <p className="mt-1 text-xs text-[#963A3A]">{errors.email}</p>}
            </div>

            <div>
              <label htmlFor="admin-pass" className="block text-sm font-medium text-[#253B35]">
                Password
              </label>
              <div className="relative">
                <input
                  id="admin-pass"
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter admin password"
                  className={`mt-1.5 w-full rounded-xl border bg-white px-4 py-2.5 pr-10 text-sm text-[#253B35] placeholder:text-[#869790] focus:border-[#164E42] focus:outline-none ${
                    errors.password ? 'border-[#963A3A]' : 'border-[#DCE1DA]'
                  }`}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute right-3 top-[54%] -translate-y-1/2 text-[#526861] hover:text-[#253B35] cursor-pointer"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
              {errors.password && (
                <p className="mt-1 text-xs text-[#963A3A]">{errors.password}</p>
              )}
            </div>

            <button
              type="submit"
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#164E42] px-6 py-3.5 text-sm font-semibold text-white hover:bg-[#103C33] transition-colors cursor-pointer"
            >
              <span>Open Admin Console</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </form>

          <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-[#E5E9E3] pt-5 text-sm text-[#526861]">
            <Link to="/login" className="font-medium text-[#164E42] hover:underline">
              Back to Student Login
            </Link>
            <Link to="/" className="text-xs text-[#526861] hover:text-[#164E42]">
              Return to Home
            </Link>
          </div>
        </div>
      </div>
    </PublicLayout>
  );
}
