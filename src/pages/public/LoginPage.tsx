import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, Eye, EyeOff } from 'lucide-react';
import { PublicLayout } from '../../layouts/PublicLayout';
import { ImageWithFallback } from '../../components/ImageWithFallback';
import { Modal } from '../../components/Modal';
import { useApp } from '../../hooks/useApp';
import { DEMO_STUDENT } from '../../data/mockData';

export function LoginPage() {
  const { loginAsStudent, pushToast } = useApp();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState<{ email?: string; password?: string }>({});

  const [forgotOpen, setForgotOpen] = useState(false);
  const [resetEmail, setResetEmail] = useState('');
  const [resetSent, setResetSent] = useState(false);
const handleSubmit = async (e: FormEvent) => {
  e.preventDefault();

  const next: { email?: string; password?: string } = {};

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
    next.email = 'Enter a valid email address.';
  }

  if (password.length < 4) {
    next.password = 'Enter your password (at least 4 characters).';
  }

  setErrors(next);
  if (Object.keys(next).length > 0) return;

  try {
    await loginAsStudent(email, password);
    navigate('/student/dashboard');
  } catch (error: any) {
    pushToast(
      'Login failed',
      error.response?.data?.message || 'Invalid email or password.',
      'warning'
    );
  }
};
    const handleFillDemo = () => {
    setEmail(DEMO_STUDENT.email);
    setPassword('student123');
    setErrors({});
  };

  const handleForgotSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(resetEmail.trim())) return;
    setResetSent(true);
    pushToast('Reset preview ready', 'No email sent — password reset requires the backend API.', 'info');
  };

  return (
    <PublicLayout>
      <div className="mx-auto max-w-6xl px-6 py-12 lg:px-8 lg:py-16">
        <div className="grid gap-10 lg:grid-cols-12 lg:items-stretch">
          <div className="hidden lg:block lg:col-span-6">
            <div className="relative h-full min-h-[500px] overflow-hidden rounded-3xl border border-[#DCE1DA] bg-[#E8E8D8]">
              <ImageWithFallback
                src="/src/assets/images/auth_hostel_courtyard_1798083080189.jpg"
                alt="University residence hall courtyard with trees and soft morning light"
                className="h-full w-full object-cover"
                fallbackTitle="LaundryLoop Student Portal"
              />
              <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#164E42]/92 via-[#164E42]/55 to-transparent p-8 text-white">
                <p className="font-display text-2xl font-semibold">
                  Pick up right where your last wash left off.
                </p>
                <p className="mt-2 text-sm text-[#DCE8E2]">
                  Check open slots, follow your queue position, and view eco insights.
                </p>
              </div>
            </div>
          </div>

          <div className="flex flex-col justify-center lg:col-span-6 rounded-3xl border border-[#DCE1DA] bg-white p-7 sm:p-10">
            <p className="text-sm font-medium text-[#4E806E]">Student portal</p>
            <h1 className="mt-1.5 font-display text-3xl font-bold text-[#164E42]">
              Welcome back
            </h1>
            <p className="mt-2 text-sm text-[#526861]">
              Sign in with your college email to open your dashboard.
            </p>

            <div className="mt-6 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#E5E9E3] bg-[#F6F6F0] px-4 py-3 text-xs text-[#526861]">
              <span>Demo mode uses local sample data.</span>
              <button
                type="button"
                onClick={handleFillDemo}
                className="font-semibold text-[#164E42] hover:underline whitespace-nowrap cursor-pointer"
              >
                Fill demo student
              </button>
            </div>

            <form onSubmit={handleSubmit} className="mt-6 space-y-5" noValidate>
              <div>
                <label htmlFor="login-email" className="block text-sm font-medium text-[#253B35]">
                  Email address
                </label>
                <input
                  id="login-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="ananya.nair@hostel.edu"
                  className={`mt-1.5 w-full rounded-xl border bg-white px-4 py-2.5 text-sm text-[#253B35] placeholder:text-[#869790] focus:border-[#164E42] focus:outline-none ${
                    errors.email ? 'border-[#963A3A]' : 'border-[#DCE1DA]'
                  }`}
                />
                {errors.email && <p className="mt-1 text-xs text-[#963A3A]">{errors.email}</p>}
              </div>

              <div>
                <label htmlFor="login-password" className="block text-sm font-medium text-[#253B35]">
                  Password
                </label>
                <div className="relative">
                  <input
                    id="login-password"
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter your password"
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

              <div className="flex items-center justify-between gap-4 text-sm">
                <label className="inline-flex items-center gap-2 text-[#526861] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={rememberMe}
                    onChange={(e) => setRememberMe(e.target.checked)}
                    className="h-4 w-4 rounded border-[#C8D0C5] accent-[#164E42]"
                  />
                  <span>Remember me</span>
                </label>
                <button
                  type="button"
                  onClick={() => {
                    setResetEmail(email);
                    setResetSent(false);
                    setForgotOpen(true);
                  }}
                  className="font-medium text-[#164E42] hover:underline cursor-pointer"
                >
                  Forgot password?
                </button>
              </div>

              <button
                type="submit"
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#164E42] px-6 py-3.5 text-sm font-semibold text-white hover:bg-[#103C33] transition-colors cursor-pointer"
              >
                <span>Sign In to Student Portal</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            </form>

            <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-[#E5E9E3] pt-5 text-sm text-[#526861]">
              <span>
                New student?{' '}
                <Link to="/register" className="font-semibold text-[#164E42] hover:underline">
                  Create an account
                </Link>
              </span>
              <Link to="/admin/login" className="text-xs font-medium text-[#526861] hover:text-[#164E42]">
                Switch to Admin Login
              </Link>
            </div>
          </div>
        </div>
      </div>

      <Modal
        open={forgotOpen}
        onClose={() => setForgotOpen(false)}
        title="Reset password"
        subtitle="Frontend UI demonstration — no real reset email is sent."
      >
        {resetSent ? (
          <div className="space-y-4">
            <p className="text-sm leading-relaxed text-[#526861]">
              When the Express &amp; MongoDB backend is connected, a reset link will be sent
              to <span className="font-medium text-[#253B35]">{resetEmail}</span>.
            </p>
            <button
              type="button"
              onClick={() => setForgotOpen(false)}
              className="w-full rounded-xl bg-[#164E42] px-4 py-2.5 text-sm font-semibold text-white cursor-pointer"
            >
              Return to Sign In
            </button>
          </div>
        ) : (
          <form onSubmit={handleForgotSubmit} className="space-y-4">
            <div>
              <label htmlFor="reset-email" className="block text-sm font-medium text-[#253B35]">
                Registered college email
              </label>
              <input
                id="reset-email"
                type="email"
                required
                value={resetEmail}
                onChange={(e) => setResetEmail(e.target.value)}
                placeholder="student@hostel.edu"
                className="mt-1.5 w-full rounded-xl border border-[#DCE1DA] px-4 py-2.5 text-sm text-[#253B35] focus:border-[#164E42] focus:outline-none"
              />
            </div>
            <button
              type="submit"
              className="w-full rounded-xl bg-[#164E42] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#103C33] transition-colors cursor-pointer"
            >
              Send Reset Preview
            </button>
          </form>
        )}
      </Modal>
    </PublicLayout>
  );
}
