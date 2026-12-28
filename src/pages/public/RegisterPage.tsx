import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, Eye, EyeOff } from 'lucide-react';
import { PublicLayout } from '../../layouts/PublicLayout';
import { ImageWithFallback } from '../../components/ImageWithFallback';
import { useApp } from '../../hooks/useApp';
import { HOSTEL_BLOCKS } from '../../utils/formatters';

interface RegisterErrors {
  fullName?: string;
  registerNumber?: string;
  email?: string;
  roomNumber?: string;
  password?: string;
  confirmPassword?: string;
}

export function RegisterPage() {
  const { registerStudent } = useApp();
  const navigate = useNavigate();

  const [fullName, setFullName] = useState('');
  const [registerNumber, setRegisterNumber] = useState('');
  const [email, setEmail] = useState('');
  const [hostelBlock, setHostelBlock] = useState(HOSTEL_BLOCKS[0]);
  const [roomNumber, setRoomNumber] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState<RegisterErrors>({});

  const validate = (): boolean => {
    const next: RegisterErrors = {};
    if (fullName.trim().length < 2) next.fullName = 'Enter your full name.';
    if (!/^[A-Za-z0-9]{5,15}$/.test(registerNumber.trim())) {
      next.registerNumber = 'Use 5–15 letters or digits (e.g., 22BCS1042).';
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      next.email = 'Enter a valid email address.';
    }
    if (roomNumber.trim().length < 2) {
      next.roomNumber = 'Enter your room number (e.g., C-314).';
    }
    if (password.length < 6) {
      next.password = 'Password must be at least 6 characters.';
    }
    if (confirmPassword !== password) {
      next.confirmPassword = 'Passwords do not match.';
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!validate()) return;
    registerStudent({
      fullName,
      registerNumber,
      email,
      hostelBlock,
      roomNumber,
    });
    navigate('/student/dashboard');
  };

  const inputBase =
    'mt-1.5 w-full rounded-xl border bg-white px-4 py-2.5 text-sm text-[#253B35] placeholder:text-[#869790] transition-colors focus:border-[#164E42] focus:outline-none';

  return (
    <PublicLayout>
      <div className="mx-auto max-w-6xl px-6 py-12 lg:px-8 lg:py-16">
        <div className="grid gap-10 lg:grid-cols-12 lg:items-stretch">
          <div className="hidden lg:block lg:col-span-5">
            <div className="relative h-full min-h-[540px] overflow-hidden rounded-3xl border border-[#DCE1DA] bg-[#E8E8D8]">
              <ImageWithFallback
                src="/src/assets/images/auth_hostel_courtyard_1798083080189.jpg"
                alt="Sunlit university residence hall courtyard"
                className="h-full w-full object-cover"
                fallbackTitle="LaundryLoop Residence Halls"
              />
              <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#164E42]/90 via-[#164E42]/55 to-transparent p-8 text-white">
                <p className="font-display text-2xl font-semibold leading-snug">
                  One account for every wash slot across campus.
                </p>
                <p className="mt-2 text-sm text-[#DCE8E2]">
                  Registration here runs in frontend demo mode using local browser state.
                </p>
              </div>
            </div>
          </div>

          <div className="lg:col-span-7 rounded-3xl border border-[#DCE1DA] bg-white p-7 sm:p-10">
            <p className="text-sm font-medium text-[#4E806E]">Student registration</p>
            <h1 className="mt-1.5 font-display text-3xl font-bold text-[#164E42]">
              Create your LaundryLoop profile
            </h1>
            <p className="mt-2 text-sm text-[#526861]">
              Fill in your residence details to reserve slots and track laundry progress.
            </p>

            <form onSubmit={handleSubmit} className="mt-8 space-y-5" noValidate>
              <div className="grid gap-5 sm:grid-cols-2">
                <div>
                  <label htmlFor="reg-name" className="block text-sm font-medium text-[#253B35]">
                    Full name
                  </label>
                  <input
                    id="reg-name"
                    type="text"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Ananya Nair"
                    className={`${inputBase} ${errors.fullName ? 'border-[#963A3A]' : 'border-[#DCE1DA]'}`}
                  />
                  {errors.fullName && (
                    <p className="mt-1 text-xs text-[#963A3A]">{errors.fullName}</p>
                  )}
                </div>

                <div>
                  <label htmlFor="reg-num" className="block text-sm font-medium text-[#253B35]">
                    Student register number
                  </label>
                  <input
                    id="reg-num"
                    type="text"
                    value={registerNumber}
                    onChange={(e) => setRegisterNumber(e.target.value)}
                    placeholder="22BCS1042"
                    className={`${inputBase} font-mono uppercase ${
                      errors.registerNumber ? 'border-[#963A3A]' : 'border-[#DCE1DA]'
                    }`}
                  />
                  {errors.registerNumber && (
                    <p className="mt-1 text-xs text-[#963A3A]">{errors.registerNumber}</p>
                  )}
                </div>
              </div>

              <div>
                <label htmlFor="reg-email" className="block text-sm font-medium text-[#253B35]">
                  College email address
                </label>
                <input
                  id="reg-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="student@hostel.edu"
                  className={`${inputBase} ${errors.email ? 'border-[#963A3A]' : 'border-[#DCE1DA]'}`}
                />
                {errors.email && (
                  <p className="mt-1 text-xs text-[#963A3A]">{errors.email}</p>
                )}
              </div>

              <div className="grid gap-5 sm:grid-cols-2">
                <div>
                  <label htmlFor="reg-block" className="block text-sm font-medium text-[#253B35]">
                    Hostel block
                  </label>
                  <select
                    id="reg-block"
                    value={hostelBlock}
                    onChange={(e) => setHostelBlock(e.target.value)}
                    className={`${inputBase} border-[#DCE1DA]`}
                  >
                    {HOSTEL_BLOCKS.map((block) => (
                      <option key={block} value={block}>
                        {block}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label htmlFor="reg-room" className="block text-sm font-medium text-[#253B35]">
                    Room number
                  </label>
                  <input
                    id="reg-room"
                    type="text"
                    value={roomNumber}
                    onChange={(e) => setRoomNumber(e.target.value)}
                    placeholder="C-314"
                    className={`${inputBase} uppercase ${
                      errors.roomNumber ? 'border-[#963A3A]' : 'border-[#DCE1DA]'
                    }`}
                  />
                  {errors.roomNumber && (
                    <p className="mt-1 text-xs text-[#963A3A]">{errors.roomNumber}</p>
                  )}
                </div>
              </div>

              <div className="grid gap-5 sm:grid-cols-2">
                <div>
                  <label htmlFor="reg-pass" className="block text-sm font-medium text-[#253B35]">
                    Password
                  </label>
                  <div className="relative">
                    <input
                      id="reg-pass"
                      type={showPassword ? 'text' : 'password'}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Minimum 6 characters"
                      className={`${inputBase} pr-10 ${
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

                <div>
                  <label htmlFor="reg-confirm" className="block text-sm font-medium text-[#253B35]">
                    Confirm password
                  </label>
                  <input
                    id="reg-confirm"
                    type={showPassword ? 'text' : 'password'}
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Re-enter password"
                    className={`${inputBase} ${
                      errors.confirmPassword ? 'border-[#963A3A]' : 'border-[#DCE1DA]'
                    }`}
                  />
                  {errors.confirmPassword && (
                    <p className="mt-1 text-xs text-[#963A3A]">{errors.confirmPassword}</p>
                  )}
                </div>
              </div>

              <button
                type="submit"
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#164E42] px-6 py-3.5 text-sm font-semibold text-white hover:bg-[#103C33] transition-colors cursor-pointer"
              >
                <span>Create Student Account</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            </form>

            <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-[#E5E9E3] pt-5 text-sm text-[#526861]">
              <span>
                Already registered?{' '}
                <Link to="/login" className="font-semibold text-[#164E42] hover:underline">
                  Student Sign In
                </Link>
              </span>
              <Link to="/admin/login" className="text-xs font-medium text-[#526861] hover:text-[#164E42]">
                Admin / Warden login
              </Link>
            </div>
          </div>
        </div>
      </div>
    </PublicLayout>
  );
}
