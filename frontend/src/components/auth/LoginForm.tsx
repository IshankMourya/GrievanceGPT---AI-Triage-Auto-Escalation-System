import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Phone, Lock, ArrowRight, ShieldCheck, Smartphone, UserCheck, ShieldAlert, Sparkles } from 'lucide-react';
import { Input } from '../common/Input';
import { Button } from '../common/Button';
import { authService } from '../../services/auth';

export const LoginForm: React.FC = () => {
  const navigate = useNavigate();
  const [mobile, setMobile] = useState('');
  const [password, setPassword] = useState('');
  const [loginMode, setLoginMode] = useState<'password' | 'otp'>('password');
  const [otpSent, setOtpSent] = useState(false);
  const [otp, setOtp] = useState('');
  const [mockOtpMsg, setMockOtpMsg] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const performLogin = async (id: string, pass: string) => {
    setIsLoading(true);
    setError(null);
    try {
      const res = await authService.login({ mobile: id, password: pass });
      if (res.user.is_admin) {
        window.location.href = '/admin';
      } else {
        window.location.href = '/file';
      }
    } catch (err: any) {
      setError(err.response?.data?.detail || 'Invalid login credentials.');
    } finally {
      setIsLoading(false);
    }
  };

  const handlePasswordLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!mobile || !password) {
      setError('Please enter your mobile/email and password.');
      return;
    }
    await performLogin(mobile, password);
  };

  const handleSendOTP = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!mobile) {
      setError('Please enter mobile number.');
      return;
    }
    setIsLoading(true);
    setError(null);
    try {
      const res = await authService.sendOTP(mobile);
      setOtpSent(true);
      setMockOtpMsg(`OTP Sent to ${mobile}. Demo OTP is ${res.mock_otp}`);
    } catch (err: any) {
      setError(err.response?.data?.detail || 'Failed to send OTP.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleVerifyOTP = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!otp) {
      setError('Please enter OTP.');
      return;
    }
    setIsLoading(true);
    setError(null);
    try {
      const res = await authService.verifyOTP(mobile, otp);
      if (res.user.is_admin) {
        window.location.href = '/admin';
      } else {
        window.location.href = '/file';
      }
    } catch (err: any) {
      setError(err.response?.data?.detail || 'Invalid OTP.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="w-full max-w-lg mx-auto space-y-6">
      
      {/* 1-Click Quick Demo Sign-In Cards */}
      <div className="glass-card p-6 rounded-2xl border border-slate-800 space-y-4 shadow-xl">
        <div className="flex items-center gap-2">
          <Sparkles className="w-5 h-5 text-orange-400" />
          <h3 className="font-bold text-white text-sm">1-Click Quick Demo Login</h3>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <button
            type="button"
            onClick={() => {
              setMobile('9876543210');
              setPassword('Pass@1234');
              performLogin('9876543210', 'Pass@1234');
            }}
            className="p-3 bg-slate-900 hover:bg-slate-800 border border-slate-700/80 hover:border-orange-500/50 rounded-xl text-left transition-all group cursor-pointer"
          >
            <div className="flex items-center gap-2 text-xs font-bold text-orange-400 mb-1">
              <UserCheck className="w-4 h-4" /> Sign In as Citizen
            </div>
            <p className="text-[11px] text-slate-400">Mobile: 9876543210</p>
            <p className="text-[10px] text-slate-500 font-mono">Pass@1234</p>
          </button>

          <button
            type="button"
            onClick={() => {
              setMobile('admin@grievancegpt.gov.in');
              setPassword('Admin@123');
              performLogin('admin@grievancegpt.gov.in', 'Admin@123');
            }}
            className="p-3 bg-slate-900 hover:bg-slate-800 border border-slate-700/80 hover:border-emerald-500/50 rounded-xl text-left transition-all group cursor-pointer"
          >
            <div className="flex items-center gap-2 text-xs font-bold text-emerald-400 mb-1">
              <ShieldAlert className="w-4 h-4" /> Sign In as Nodal Admin
            </div>
            <p className="text-[11px] text-slate-400 truncate">admin@grievancegpt.gov.in</p>
            <p className="text-[10px] text-slate-500 font-mono">Admin@123</p>
          </button>
        </div>
      </div>

      {/* Main Login Form */}
      <div className="glass-card p-8 rounded-2xl border border-slate-800 space-y-6 shadow-2xl">
        <div className="text-center space-y-2">
          <div className="w-12 h-12 rounded-2xl bg-orange-500/10 border border-orange-500/30 flex items-center justify-center text-orange-400 mx-auto">
            <ShieldCheck className="w-6 h-6" />
          </div>
          <h2 className="text-2xl font-bold text-white">CPGRAMS Portal Login</h2>
          <p className="text-xs text-slate-400">Enter your credentials to access citizen & department portals</p>
        </div>

        {/* Mode Switcher */}
        <div className="flex bg-slate-950 p-1 rounded-xl border border-slate-800 text-xs font-semibold">
          <button
            type="button"
            onClick={() => { setLoginMode('password'); setError(null); }}
            className={`flex-1 py-2 rounded-lg transition-all ${loginMode === 'password' ? 'bg-orange-500 text-white shadow-md' : 'text-slate-400 hover:text-white'}`}
          >
            Password Sign In
          </button>
          <button
            type="button"
            onClick={() => { setLoginMode('otp'); setError(null); }}
            className={`flex-1 py-2 rounded-lg transition-all ${loginMode === 'otp' ? 'bg-orange-500 text-white shadow-md' : 'text-slate-400 hover:text-white'}`}
          >
            Instant Mobile OTP
          </button>
        </div>

        {error && (
          <div className="p-3.5 bg-rose-500/10 border border-rose-500/30 rounded-xl text-xs text-rose-300">
            {error}
          </div>
        )}

        {loginMode === 'password' ? (
          <form onSubmit={handlePasswordLogin} className="space-y-4">
            <Input
              label="Mobile Number or Admin Email"
              placeholder="e.g. 9876543210 or admin@grievancegpt.gov.in"
              value={mobile}
              onChange={(e) => setMobile(e.target.value)}
              icon={<Phone className="w-4 h-4" />}
            />
            <Input
              label="Password"
              type="password"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              icon={<Lock className="w-4 h-4" />}
            />
            <Button variant="primary" size="lg" className="w-full" isLoading={isLoading} icon={<ArrowRight className="w-4 h-4" />}>
              Sign In to Portal
            </Button>
          </form>
        ) : (
          <form onSubmit={!otpSent ? handleSendOTP : handleVerifyOTP} className="space-y-4">
            <Input
              label="Registered Mobile Number"
              placeholder="e.g. 9876543210"
              value={mobile}
              disabled={otpSent}
              onChange={(e) => setMobile(e.target.value)}
              icon={<Phone className="w-4 h-4" />}
            />

            {otpSent && (
              <>
                {mockOtpMsg && <div className="text-xs text-emerald-400 font-mono p-2 bg-emerald-500/10 border border-emerald-500/30 rounded">{mockOtpMsg}</div>}
                <Input
                  label="Enter 6-Digit OTP"
                  placeholder="123456"
                  value={otp}
                  onChange={(e) => setOtp(e.target.value)}
                  icon={<Smartphone className="w-4 h-4" />}
                />
              </>
            )}

            <Button variant="primary" size="lg" className="w-full" isLoading={isLoading}>
              {!otpSent ? 'Send OTP SMS' : 'Verify OTP & Continue'}
            </Button>
          </form>
        )}

        <div className="text-center pt-2 text-xs text-slate-400">
          Don't have a citizen account?{' '}
          <Link to="/register" className="text-orange-400 hover:underline font-semibold">
            Register New Citizen Account
          </Link>
        </div>
      </div>
    </div>
  );
};
