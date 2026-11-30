import React, { useEffect, useState } from 'react';
import { ArrowLeft, Eye, EyeOff, KeyRound, ShieldCheck } from 'lucide-react';
import { motion } from 'motion/react';
import { api } from '../lib/api';
import type { AuthStatus, AuthUser } from '../lib/api';
import { RooznamLogo } from './Icons';

interface AdminPortalPageProps {
  onAdminAuthenticated: (user: AuthUser, token: string) => void;
  onBackToStore: () => void;
}

export function AdminPortalPage({
  onAdminAuthenticated,
  onBackToStore,
}: AdminPortalPageProps) {
  const [authStatus, setAuthStatus] = useState<AuthStatus | null>(null);
  const [statusLoading, setStatusLoading] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [adminName, setAdminName] = useState('');
  const [adminEmail, setAdminEmail] = useState('');
  const [adminPassword, setAdminPassword] = useState('');
  const [adminConfirm, setAdminConfirm] = useState('');
  const [adminPasscode, setAdminPasscode] = useState('');
  const [showPass, setShowPass] = useState(false);

  useEffect(() => {
    setStatusLoading(true);
    api
      .getAuthStatus()
      .then((status) => setAuthStatus(status))
      .catch(() => {
        setAuthStatus({ hasAdminAccount: false, hasEnvPasscode: false, needsAdminSetup: true });
      })
      .finally(() => setStatusLoading(false));
  }, []);

  const handleClaimSetup = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (adminPassword.length < 8) {
      setError('Admin password must be at least 8 characters.');
      return;
    }
    if (adminPassword !== adminConfirm) {
      setError('Admin passwords do not match.');
      return;
    }
    setLoading(true);
    try {
      const { user, token } = await api.adminSetup({
        name: adminName.trim(),
        email: adminEmail.trim(),
        password: adminPassword,
      });
      onAdminAuthenticated(user, token);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to claim admin account.');
    } finally {
      setLoading(false);
    }
  };

  const handleEmailLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const { user, token } = await api.login({
        email: adminEmail.trim(),
        password: adminPassword,
      });
      if (user.role !== 'admin') {
        setError('This account does not have admin privileges.');
        setLoading(false);
        return;
      }
      onAdminAuthenticated(user, token);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Invalid admin email or password.');
    } finally {
      setLoading(false);
    }
  };

  const handlePasscodeLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const { user, token } = await api.adminPasscodeLogin(adminPasscode);
      onAdminAuthenticated(user, token);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Invalid admin passcode.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#f6f4fa] flex flex-col justify-center py-10 px-4">
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.25 }}
        className="max-w-lg w-full mx-auto"
      >
        <div className="flex items-center justify-between mb-6">
          <RooznamLogo size="md" />
          <button
            type="button"
            onClick={onBackToStore}
            className="inline-flex items-center gap-1.5 text-xs font-bold text-[#520d75] hover:underline cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to Store</span>
          </button>
        </div>

        <div className="bg-white rounded-2xl border border-purple-100 shadow-sm p-6 sm:p-8 space-y-5">
          <div className="flex items-center gap-2.5 pb-4 border-b border-purple-50">
            <div className="w-10 h-10 rounded-xl bg-[#faf5fd] text-[#520d75] flex items-center justify-center border border-purple-100">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <p className="text-[11px] font-extrabold uppercase tracking-wider text-[#d91b7e]">
                Rooznam Store Management
              </p>
              <h1 className="text-lg font-extrabold text-[#38035e]">Admin Portal</h1>
            </div>
          </div>

          {error && (
            <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-xs font-semibold text-red-700">
              {error}
            </div>
          )}

          {statusLoading ? (
            <p className="text-xs text-gray-500 py-4 text-center">Loading admin portal...</p>
          ) : authStatus?.needsAdminSetup ? (
            <div className="space-y-5">
              <form onSubmit={handleClaimSetup} className="space-y-4">
                <div>
                  <h2 className="text-base font-extrabold text-[#38035e]">
                    Claim Your Rooznam Admin Account
                  </h2>
                  <p className="text-xs text-gray-600 mt-1 leading-relaxed">
                    Create your store owner login once to unlock the Admin Dashboard. After setup
                    completes, this claim form locks automatically.
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div>
                    <label className="block text-xs font-bold text-gray-700 mb-1">
                      Owner Name *
                    </label>
                    <input
                      type="text"
                      required
                      value={adminName}
                      onChange={(e) => setAdminName(e.target.value)}
                      placeholder="e.g. Store Owner"
                      className="w-full h-10 px-3 border border-gray-200 rounded-md bg-white text-sm focus:outline-none focus:border-[#6a0dad]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-gray-700 mb-1">
                      Admin Email *
                    </label>
                    <input
                      type="email"
                      required
                      value={adminEmail}
                      onChange={(e) => setAdminEmail(e.target.value)}
                      placeholder="ahmadmail59268@gmail.com"
                      className="w-full h-10 px-3 border border-gray-200 rounded-md bg-white text-sm focus:outline-none focus:border-[#6a0dad]"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div>
                    <label className="block text-xs font-bold text-gray-700 mb-1">
                      Admin Password (min 8 chars) *
                    </label>
                    <div className="relative">
                      <input
                        type={showPass ? 'text' : 'password'}
                        required
                        minLength={8}
                        value={adminPassword}
                        onChange={(e) => setAdminPassword(e.target.value)}
                        placeholder="Create strong password"
                        className="w-full h-10 px-3 pr-9 border border-gray-200 rounded-md bg-white text-sm focus:outline-none focus:border-[#6a0dad]"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPass((v) => !v)}
                        aria-label="Toggle password visibility"
                        className="absolute right-2.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-700 cursor-pointer"
                      >
                        {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-gray-700 mb-1">
                      Confirm Password *
                    </label>
                    <input
                      type={showPass ? 'text' : 'password'}
                      required
                      minLength={8}
                      value={adminConfirm}
                      onChange={(e) => setAdminConfirm(e.target.value)}
                      placeholder="Confirm password"
                      className="w-full h-10 px-3 border border-gray-200 rounded-md bg-white text-sm focus:outline-none focus:border-[#6a0dad]"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full py-2.5 rounded-md bg-[#38035e] hover:bg-[#520d75] disabled:opacity-60 text-white text-sm font-bold transition-colors cursor-pointer"
                >
                  {loading ? 'Setting up Admin Dashboard...' : 'Create Admin & Open Dashboard'}
                </button>
              </form>

              {authStatus.hasEnvPasscode && (
                <form
                  onSubmit={handlePasscodeLogin}
                  className="pt-4 border-t border-purple-100 space-y-3"
                >
                  <h3 className="text-xs font-extrabold uppercase tracking-wider text-[#6a0dad]">
                    Or Sign In With Server Admin Passcode
                  </h3>
                  <div className="flex flex-col sm:flex-row gap-2.5">
                    <div className="relative flex-1">
                      <KeyRound className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
                      <input
                        type={showPass ? 'text' : 'password'}
                        required
                        value={adminPasscode}
                        onChange={(e) => setAdminPasscode(e.target.value)}
                        placeholder="Enter server admin passcode"
                        className="w-full h-10 pl-9 pr-3 border border-gray-200 rounded-md bg-white text-sm focus:outline-none focus:border-[#6a0dad]"
                      />
                    </div>
                    <button
                      type="submit"
                      disabled={loading}
                      className="px-5 py-2.5 rounded-md bg-[#6a0dad] hover:bg-[#520d75] text-white text-xs font-bold cursor-pointer shrink-0"
                    >
                      {loading ? 'Verifying...' : 'Unlock'}
                    </button>
                  </div>
                </form>
              )}
            </div>
          ) : (
            <div className="space-y-5">
              {authStatus?.hasAdminAccount && (
                <form onSubmit={handleEmailLogin} className="space-y-4">
                  <h2 className="text-sm font-extrabold text-[#38035e]">Admin Sign In</h2>
                  <div>
                    <label className="block text-xs font-bold text-gray-700 mb-1">
                      Admin Email *
                    </label>
                    <input
                      type="email"
                      required
                      value={adminEmail}
                      onChange={(e) => setAdminEmail(e.target.value)}
                      placeholder="ahmadmail59268@gmail.com"
                      className="w-full h-10 px-3 border border-gray-200 rounded-md bg-white text-sm focus:outline-none focus:border-[#6a0dad]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-gray-700 mb-1">
                      Password *
                    </label>
                    <div className="relative">
                      <input
                        type={showPass ? 'text' : 'password'}
                        required
                        value={adminPassword}
                        onChange={(e) => setAdminPassword(e.target.value)}
                        placeholder="Enter admin password"
                        className="w-full h-10 px-3 pr-9 border border-gray-200 rounded-md bg-white text-sm focus:outline-none focus:border-[#6a0dad]"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPass((v) => !v)}
                        aria-label="Toggle password visibility"
                        className="absolute right-2.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-700 cursor-pointer"
                      >
                        {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>
                  </div>
                  <button
                    type="submit"
                    disabled={loading}
                    className="w-full py-2.5 rounded-md bg-[#6a0dad] hover:bg-[#520d75] disabled:opacity-60 text-white text-sm font-bold cursor-pointer"
                  >
                    {loading ? 'Signing in...' : 'Open Admin Dashboard'}
                  </button>
                </form>
              )}

              {authStatus?.hasEnvPasscode && (
                <form
                  onSubmit={handlePasscodeLogin}
                  className={`space-y-3 ${
                    authStatus?.hasAdminAccount ? 'pt-4 border-t border-purple-100' : ''
                  }`}
                >
                  <h3 className="text-sm font-extrabold text-[#38035e]">
                    Admin Passcode Sign In
                  </h3>
                  <div className="relative">
                    <KeyRound className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type={showPass ? 'text' : 'password'}
                      required
                      value={adminPasscode}
                      onChange={(e) => setAdminPasscode(e.target.value)}
                      placeholder="Enter server admin passcode"
                      className="w-full h-10 pl-9 pr-9 border border-gray-200 rounded-md bg-white text-sm focus:outline-none focus:border-[#6a0dad]"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPass((v) => !v)}
                      aria-label="Toggle passcode visibility"
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-700 cursor-pointer"
                    >
                      {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                  <button
                    type="submit"
                    disabled={loading}
                    className="w-full py-2.5 rounded-md bg-[#38035e] hover:bg-[#520d75] text-white text-sm font-bold cursor-pointer"
                  >
                    {loading ? 'Verifying...' : 'Unlock Admin Dashboard'}
                  </button>
                </form>
              )}
            </div>
          )}
        </div>
      </motion.div>
    </div>
  );
}
