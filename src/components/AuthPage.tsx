import React, { useEffect, useState } from 'react';
import { Eye, EyeOff } from 'lucide-react';
import { motion } from 'motion/react';
import { buildWhatsAppUrl, WHATSAPP_DISPLAY } from '../data/catalog';
import { api } from '../lib/api';
import type { AuthUser } from '../lib/api';

export type AuthTab = 'login' | 'signup';

interface AuthPageProps {
  initialTab?: AuthTab;
  onAuthSuccess: (user: AuthUser, token: string) => void;
  onBackHome: () => void;
  onOpenInfoPage?: (pageKey: string) => void;
}

export function AuthPage({
  initialTab = 'login',
  onAuthSuccess,
  onOpenInfoPage,
}: AuthPageProps) {
  const [showLostPasswordNote, setShowLostPasswordNote] = useState(false);

  const [loginLoading, setLoginLoading] = useState(false);
  const [loginError, setLoginError] = useState<string | null>(null);

  const [registerLoading, setRegisterLoading] = useState(false);
  const [registerError, setRegisterError] = useState<string | null>(null);

  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(false);
  const [showLoginPass, setShowLoginPass] = useState(false);

  const [regEmail, setRegEmail] = useState('');
  const [regFirstName, setRegFirstName] = useState('');
  const [regPhone, setRegPhone] = useState('');
  const [regPassword, setRegPassword] = useState('');
  const [showRegPass, setShowRegPass] = useState(false);

  useEffect(() => {
    setLoginError(null);
    setRegisterError(null);
  }, [initialTab]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError(null);
    setLoginLoading(true);
    try {
      const { user, token } = await api.login({
        email: loginEmail.trim(),
        password: loginPassword,
      });
      onAuthSuccess(user, token);
    } catch (err) {
      setLoginError(err instanceof Error ? err.message : 'Invalid email or password.');
    } finally {
      setLoginLoading(false);
    }
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setRegisterError(null);
    if (regPassword.length < 6) {
      setRegisterError('Password must be at least 6 characters.');
      return;
    }
    setRegisterLoading(true);
    try {
      const { user, token } = await api.signup({
        name: regFirstName.trim(),
        email: regEmail.trim(),
        phone: regPhone.trim(),
        city: 'Lahore',
        password: regPassword,
      });
      onAuthSuccess(user, token);
    } catch (err) {
      setRegisterError(err instanceof Error ? err.message : 'Unable to register account.');
    } finally {
      setRegisterLoading(false);
    }
  };

  return (
    <motion.section
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.28 }}
      className="bg-white py-10 sm:py-14 lg:py-16"
    >
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 text-left">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-10 lg:gap-14 items-start">
          {/* LEFT COLUMN: LOGIN */}
          <div>
            <h1 className="text-lg sm:text-xl font-bold text-gray-900 mb-6">Login</h1>

            {loginError && (
              <div className="mb-4 p-3 rounded-md bg-red-50 border border-red-200 text-xs font-semibold text-red-700">
                {loginError}
              </div>
            )}

            <form onSubmit={handleLogin} className="space-y-4">
              <div>
                <label
                  htmlFor="rooznam-login-email"
                  className="block text-xs sm:text-[13px] text-gray-700 mb-1.5"
                >
                  Username or email address <span className="text-red-500">*</span>
                </label>
                <input
                  id="rooznam-login-email"
                  type="email"
                  required
                  value={loginEmail}
                  onChange={(e) => setLoginEmail(e.target.value)}
                  className="w-full h-11 px-3.5 border border-gray-200 rounded-xs bg-white text-sm text-gray-800 focus:outline-none focus:border-[#6a0dad] focus:ring-1 focus:ring-[#6a0dad]/30 transition-colors"
                />
              </div>

              <div>
                <label
                  htmlFor="rooznam-login-password"
                  className="block text-xs sm:text-[13px] text-gray-700 mb-1.5"
                >
                  Password <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <input
                    id="rooznam-login-password"
                    type={showLoginPass ? 'text' : 'password'}
                    required
                    value={loginPassword}
                    onChange={(e) => setLoginPassword(e.target.value)}
                    className="w-full h-11 px-3.5 pr-10 border border-gray-200 rounded-xs bg-white text-sm text-gray-800 focus:outline-none focus:border-[#6a0dad] focus:ring-1 focus:ring-[#6a0dad]/30 transition-colors"
                  />
                  <button
                    type="button"
                    onClick={() => setShowLoginPass((v) => !v)}
                    aria-label="Toggle login password visibility"
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-700 cursor-pointer"
                  >
                    {showLoginPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <div className="pt-1">
                <label className="inline-flex items-center gap-2 text-xs sm:text-[13px] text-gray-700 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={rememberMe}
                    onChange={(e) => setRememberMe(e.target.checked)}
                    className="w-3.5 h-3.5 rounded-xs border-gray-300 accent-[#6a0dad]"
                  />
                  <span>Remember me</span>
                </label>
              </div>

              <div className="pt-1">
                <button
                  type="submit"
                  disabled={loginLoading}
                  className="px-6 py-2.5 rounded-md bg-[#6a0dad] hover:bg-[#520d75] disabled:opacity-60 text-white text-xs sm:text-sm font-bold shadow-xs transition-colors cursor-pointer"
                >
                  {loginLoading ? 'Logging in...' : 'Log in'}
                </button>
              </div>

              <div>
                <button
                  type="button"
                  onClick={() => setShowLostPasswordNote((prev) => !prev)}
                  className="text-xs sm:text-[13px] text-[#6a0dad] hover:underline cursor-pointer"
                >
                  Lost your password?
                </button>

                {showLostPasswordNote && (
                  <p className="mt-2.5 p-3 rounded-md bg-[#faf5fd] border border-purple-100 text-xs text-gray-600 leading-relaxed">
                    Need help resetting your Rooznam account password? Message our parent support
                    team on WhatsApp at{' '}
                    <a
                      href={buildWhatsAppUrl(
                        'Assalam-o-Alaikum Rooznam! I need help resetting my account password.'
                      )}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="font-bold text-[#6a0dad] underline"
                    >
                      {WHATSAPP_DISPLAY}
                    </a>{' '}
                    and we will assist right away.
                  </p>
                )}
              </div>
            </form>
          </div>

          {/* RIGHT COLUMN: REGISTER */}
          <div>
            <h2 className="text-lg sm:text-xl font-bold text-gray-900 mb-6">Register</h2>

            {registerError && (
              <div className="mb-4 p-3 rounded-md bg-red-50 border border-red-200 text-xs font-semibold text-red-700">
                {registerError}
              </div>
            )}

            <form onSubmit={handleRegister} className="space-y-4">
              <div>
                <label
                  htmlFor="rooznam-reg-email"
                  className="block text-xs sm:text-[13px] text-gray-700 mb-1.5"
                >
                  Email address <span className="text-red-500">*</span>
                </label>
                <input
                  id="rooznam-reg-email"
                  type="email"
                  required
                  value={regEmail}
                  onChange={(e) => setRegEmail(e.target.value)}
                  className="w-full h-11 px-3.5 border border-gray-200 rounded-xs bg-white text-sm text-gray-800 focus:outline-none focus:border-[#6a0dad] focus:ring-1 focus:ring-[#6a0dad]/30 transition-colors"
                />
              </div>

              <p className="text-xs sm:text-[13px] text-gray-700">
                A confirmation &amp; account welcome note will be linked to your email address.
              </p>

              <div>
                <label
                  htmlFor="rooznam-reg-name"
                  className="block text-xs sm:text-[13px] text-gray-700 mb-1.5"
                >
                  First Name <span className="text-red-500">*</span>
                </label>
                <input
                  id="rooznam-reg-name"
                  type="text"
                  required
                  value={regFirstName}
                  onChange={(e) => setRegFirstName(e.target.value)}
                  className="w-full h-11 px-3.5 border border-gray-200 rounded-xs bg-white text-sm text-gray-800 focus:outline-none focus:border-[#6a0dad] focus:ring-1 focus:ring-[#6a0dad]/30 transition-colors"
                />
              </div>

              <div>
                <label
                  htmlFor="rooznam-reg-phone"
                  className="block text-xs sm:text-[13px] text-gray-700 mb-1.5"
                >
                  Phone <span className="text-red-500">*</span>
                </label>
                <input
                  id="rooznam-reg-phone"
                  type="tel"
                  required
                  value={regPhone}
                  onChange={(e) => setRegPhone(e.target.value)}
                  className="w-full h-11 px-3.5 border border-gray-200 rounded-xs bg-white text-sm text-gray-800 focus:outline-none focus:border-[#6a0dad] focus:ring-1 focus:ring-[#6a0dad]/30 transition-colors"
                />
              </div>

              <div>
                <label
                  htmlFor="rooznam-reg-password"
                  className="block text-xs sm:text-[13px] text-gray-700 mb-1.5"
                >
                  Password <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <input
                    id="rooznam-reg-password"
                    type={showRegPass ? 'text' : 'password'}
                    required
                    minLength={6}
                    value={regPassword}
                    onChange={(e) => setRegPassword(e.target.value)}
                    placeholder="Minimum 6 characters"
                    className="w-full h-11 px-3.5 pr-10 border border-gray-200 rounded-xs bg-white text-sm text-gray-800 placeholder-gray-300 focus:outline-none focus:border-[#6a0dad] focus:ring-1 focus:ring-[#6a0dad]/30 transition-colors"
                  />
                  <button
                    type="button"
                    onClick={() => setShowRegPass((v) => !v)}
                    aria-label="Toggle register password visibility"
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-700 cursor-pointer"
                  >
                    {showRegPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <p className="text-xs text-gray-600 leading-relaxed pt-1">
                Your personal data will be used to support your experience throughout this website,
                to manage access to your account, and for other purposes described in our{' '}
                <button
                  type="button"
                  onClick={() => onOpenInfoPage?.('privacy')}
                  className="text-[#6a0dad] hover:underline cursor-pointer"
                >
                  privacy policy
                </button>
                .
              </p>

              <div className="pt-1">
                <button
                  type="submit"
                  disabled={registerLoading}
                  className="px-6 py-2.5 rounded-md bg-[#6a0dad] hover:bg-[#520d75] disabled:opacity-60 text-white text-xs sm:text-sm font-bold shadow-xs transition-colors cursor-pointer"
                >
                  {registerLoading ? 'Registering...' : 'Register'}
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </motion.section>
  );
}
