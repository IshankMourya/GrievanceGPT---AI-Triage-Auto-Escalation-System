import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Shield, Mic, Search, User as UserIcon, LogOut, Globe, Menu, X, ShieldAlert } from 'lucide-react';
import { LANGUAGES } from '../../utils/constants';
import { Button } from '../common/Button';
import i18n from '../../i18n';

export const Navbar: React.FC = () => {
  const location = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [currentLang, setCurrentLang] = useState(i18n.language || 'en');

  const userJson = localStorage.getItem('grievance_user');
  const user = userJson ? JSON.parse(userJson) : null;

  const handleLanguageChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const lang = e.target.value;
    setCurrentLang(lang);
    i18n.changeLanguage(lang);
  };

  const handleLogout = () => {
    localStorage.removeItem('grievance_token');
    localStorage.removeItem('grievance_user');
    window.location.href = '/login';
  };

  const navLinks = [
    { name: 'Home', path: '/' },
    { name: 'File Grievance', path: '/file' },
    { name: 'Track Status', path: '/track' },
    { name: 'Officer Dashboard', path: '/admin' },
  ];

  return (
    <header className="sticky top-0 z-40 w-full glass-panel border-b border-slate-800/80 shadow-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-20">
          
          {/* Brand Logo */}
          <Link to="/" className="flex items-center gap-3 group">
            <div className="w-11 h-11 rounded-xl bg-gradient-to-tr from-orange-500 via-amber-500 to-emerald-500 p-0.5 shadow-lg shadow-orange-500/20 group-hover:scale-105 transition-transform">
              <div className="w-full h-full bg-slate-950 rounded-[10px] flex items-center justify-center">
                <Shield className="w-6 h-6 text-orange-400" />
              </div>
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="font-black text-xl tracking-tight text-white">Grievance<span className="text-orange-400">GPT</span></span>
                <span className="bg-orange-500/20 text-orange-400 border border-orange-500/30 text-[10px] font-bold px-1.5 py-0.5 rounded">CPGRAMS 2.0</span>
              </div>
              <p className="text-[11px] text-slate-400 font-medium">Govt. of India Citizen Portal</p>
            </div>
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center gap-1 bg-slate-950/60 p-1.5 rounded-xl border border-slate-800">
            {navLinks.map((link) => {
              const isActive = location.pathname === link.path;
              return (
                <Link
                  key={link.path}
                  to={link.path}
                  className={`px-4 py-2 text-sm font-medium rounded-lg transition-all ${
                    isActive
                      ? 'bg-gradient-to-r from-orange-500 to-amber-500 text-white shadow-md'
                      : 'text-slate-300 hover:text-white hover:bg-slate-800/60'
                  }`}
                >
                  {link.name}
                </Link>
              );
            })}
          </nav>

          {/* Right Actions: Language Switcher + User Profile */}
          <div className="hidden md:flex items-center gap-3">
            {/* Language Dropdown */}
            <div className="flex items-center gap-2 bg-slate-900/90 border border-slate-700/80 px-3 py-1.5 rounded-lg text-xs">
              <Globe className="w-4 h-4 text-orange-400" />
              <select
                value={currentLang}
                onChange={handleLanguageChange}
                className="bg-transparent text-slate-200 focus:outline-none cursor-pointer font-medium"
              >
                {LANGUAGES.map((lang) => (
                  <option key={lang.code} value={lang.code} className="bg-slate-900 text-slate-100">
                    {lang.native} ({lang.name})
                  </option>
                ))}
              </select>
            </div>

            {/* Auth Buttons */}
            {user ? (
              <div className="flex items-center gap-2">
                <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-slate-800/80 border border-slate-700/60 text-xs text-slate-200">
                  <UserIcon className="w-4 h-4 text-emerald-400" />
                  <span className="font-semibold">{user.name}</span>
                </div>
                <Button variant="ghost" size="sm" onClick={handleLogout} title="Logout">
                  <LogOut className="w-4 h-4 text-rose-400" />
                </Button>
              </div>
            ) : (
              <Link to="/login">
                <Button variant="primary" size="sm">
                  Sign In / Register
                </Button>
              </Link>
            )}
          </div>

          {/* Mobile Menu Toggle */}
          <div className="md:hidden flex items-center gap-2">
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 rounded-lg bg-slate-800 text-slate-300 hover:text-white"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>

        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="md:hidden glass-panel border-b border-slate-800 px-4 pt-2 pb-6 space-y-3">
          {navLinks.map((link) => (
            <Link
              key={link.path}
              to={link.path}
              onClick={() => setMobileMenuOpen(false)}
              className="block px-3 py-2 text-base font-medium rounded-lg text-slate-200 hover:bg-slate-800"
            >
              {link.name}
            </Link>
          ))}
          <div className="pt-2 border-t border-slate-800 flex items-center justify-between">
            <span className="text-xs text-slate-400">Language</span>
            <select
              value={currentLang}
              onChange={handleLanguageChange}
              className="bg-slate-900 text-slate-100 text-xs p-2 rounded border border-slate-700"
            >
              {LANGUAGES.map((l) => (
                <option key={l.code} value={l.code}>{l.native}</option>
              ))}
            </select>
          </div>
        </div>
      )}
    </header>
  );
};

export const Footer: React.FC = () => {
  return (
    <footer className="bg-slate-950 border-t border-slate-800/80 py-10 mt-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-8">
          <div>
            <h4 className="text-lg font-bold text-white mb-2">GrievanceGPT 🇮🇳</h4>
            <p className="text-sm text-slate-400 leading-relaxed">
              AI-driven CPGRAMS modernization platform enabling 500M+ citizens across India to file complaints by voice, automatically route to ministries, and track resolution timelines.
            </p>
          </div>
          <div>
            <h5 className="text-xs font-semibold text-slate-300 uppercase tracking-wider mb-3">Key Government Services</h5>
            <ul className="space-y-2 text-sm text-slate-400">
              <li>Ministry of Railways Grievance Redressal</li>
              <li>Road Transport & Highways Helpline</li>
              <li>National Consumer Helpline & Refunds</li>
              <li>Banking & Digital Payment Disputes</li>
            </ul>
          </div>
          <div>
            <h5 className="text-xs font-semibold text-slate-300 uppercase tracking-wider mb-3">Security & Compliance</h5>
            <p className="text-xs text-slate-400 leading-relaxed">
              MeitY & UIDAI compliant architecture. Masked Aadhaar credentials, TLS 1.3 encrypted transmission, and zero PII storage in application logs.
            </p>
          </div>
        </div>
        <div className="pt-6 border-t border-slate-900 flex flex-col sm:flex-row items-center justify-between text-xs text-slate-500 gap-4">
          <p>© 2026 GrievanceGPT. Designed for CPGRAMS Modernization Initiative.</p>
          <div className="flex items-center gap-4">
            <span>Terms of Service</span>
            <span>Privacy Policy</span>
            <span>Accessibility</span>
          </div>
        </div>
      </div>
    </footer>
  );
};
