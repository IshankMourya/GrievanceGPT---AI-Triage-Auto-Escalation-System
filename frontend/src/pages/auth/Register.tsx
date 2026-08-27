import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { User, Phone, Lock, Mail, Shield, ArrowRight } from 'lucide-react';
import { Input } from '../../components/common/Input';
import { Button } from '../../components/common/Button';
import { authService } from '../../services/auth';

export const Register: React.FC = () => {
  const navigate = useNavigate();
  const [name, setName] = useState('');
  const [mobile, setMobile] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [aadhaar, setAadhaar] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !mobile || !password) {
      setError('Please provide full name, mobile, and password.');
      return;
    }
    setIsLoading(true);
    setError(null);
    try {
      await authService.register({ name, mobile, email, password, aadhaar });
      navigate('/login');
    } catch (err: any) {
      setError(err.response?.data?.detail || 'Registration failed.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="py-8">
      <div className="w-full max-w-md mx-auto glass-card p-8 rounded-2xl border border-slate-800 space-y-6 shadow-2xl">
        <div className="text-center space-y-2">
          <div className="w-12 h-12 rounded-2xl bg-orange-500/10 border border-orange-500/30 flex items-center justify-center text-orange-400 mx-auto">
            <User className="w-6 h-6" />
          </div>
          <h2 className="text-2xl font-bold text-white">New Citizen Registration</h2>
          <p className="text-xs text-slate-400">Register for voice-first CPGRAMS grievance redressal</p>
        </div>

        {error && (
          <div className="p-3 bg-rose-500/10 border border-rose-500/30 rounded-xl text-xs text-rose-300">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <Input
            label="Full Name"
            placeholder="e.g. Rajesh Kumar"
            value={name}
            onChange={(e) => setName(e.target.value)}
            icon={<User className="w-4 h-4" />}
          />
          <Input
            label="Mobile Number"
            placeholder="e.g. 9876543210"
            value={mobile}
            onChange={(e) => setMobile(e.target.value)}
            icon={<Phone className="w-4 h-4" />}
          />
          <Input
            label="Email Address (Optional)"
            type="email"
            placeholder="e.g. rajesh@example.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            icon={<Mail className="w-4 h-4" />}
          />
          <Input
            label="Password"
            type="password"
            placeholder="At least 6 characters"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            icon={<Lock className="w-4 h-4" />}
          />
          <Input
            label="Aadhaar Number (Optional eKYC)"
            placeholder="1234-5678-9012 (Will be masked)"
            value={aadhaar}
            onChange={(e) => setAadhaar(e.target.value)}
            icon={<Shield className="w-4 h-4" />}
          />

          <Button variant="primary" size="lg" className="w-full" isLoading={isLoading} icon={<ArrowRight className="w-4 h-4" />}>
            Create Citizen Account
          </Button>
        </form>

        <div className="text-center pt-2 text-xs text-slate-400">
          Already registered?{' '}
          <Link to="/login" className="text-orange-400 hover:underline font-semibold">
            Sign In Here
          </Link>
        </div>
      </div>
    </div>
  );
};
