import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { 
  Mic, 
  Search, 
  ShieldCheck, 
  Clock, 
  Sparkles, 
  Building2, 
  Globe2, 
  CheckCircle2, 
  ArrowRight,
  TrendingUp,
  AlertTriangle
} from 'lucide-react';
import { Button } from '../components/common/Button';
import { Input } from '../components/common/Input';

export const Home: React.FC = () => {
  const navigate = useNavigate();
  const [trackRegNum, setTrackRegNum] = useState('');

  const handleTrackSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (trackRegNum) {
      navigate(`/track?registration_number=${encodeURIComponent(trackRegNum.trim())}`);
    }
  };

  return (
    <div className="space-y-16 py-6">
      
      {/* Hero Section */}
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-b from-slate-900 via-slate-950 to-slate-900 border border-slate-800 p-8 sm:p-14 shadow-2xl">
        <div className="absolute top-0 right-0 -mt-12 -mr-12 w-96 h-96 bg-orange-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 left-0 -mb-12 -ml-12 w-96 h-96 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10 max-w-3xl space-y-6">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-orange-500/10 border border-orange-500/30 text-orange-400 text-xs font-semibold">
            <Sparkles className="w-4 h-4" />
            CPGRAMS Modernization Initiative • Govt. of India
          </div>

          <h1 className="text-4xl sm:text-6xl font-black text-white tracking-tight leading-tight">
            Speak Your Grievance. <br />
            <span className="bg-gradient-to-r from-orange-400 via-amber-300 to-emerald-400 bg-clip-text text-transparent">
              AI Does The Rest.
            </span>
          </h1>

          <p className="text-base sm:text-lg text-slate-300 leading-relaxed">
            India's first voice-first citizen grievance portal. File petitions in 22 regional languages, auto-route to correct ministries, generate formal CPGRAMS drafts, and auto-escalate delayed complaints.
          </p>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-4 pt-4">
            <Link to="/file">
              <Button size="lg" variant="primary" icon={<Mic className="w-5 h-5 animate-pulse" />}>
                File Grievance by Voice / Text
              </Button>
            </Link>
            <Link to="/track">
              <Button size="lg" variant="outline" icon={<Search className="w-5 h-5" />}>
                Track Existing Complaint
              </Button>
            </Link>
          </div>
        </div>

        {/* Quick Tracking Search Bar floating box */}
        <div className="mt-12 relative z-10 max-w-xl glass-card p-4 rounded-2xl border border-slate-700/80 shadow-xl">
          <form onSubmit={handleTrackSubmit} className="flex flex-col sm:flex-row items-center gap-3">
            <div className="flex-1 w-full">
              <Input
                placeholder="Enter Registration ID (e.g. CPGRAMS-2026-881920)"
                value={trackRegNum}
                onChange={(e) => setTrackRegNum(e.target.value)}
                icon={<Search className="w-4 h-4 text-orange-400" />}
              />
            </div>
            <Button type="submit" variant="secondary" className="w-full sm:w-auto shrink-0">
              Track Status
            </Button>
          </form>
        </div>
      </section>

      {/* Live Stats Highlights */}
      <section className="grid grid-cols-1 md:grid-cols-4 gap-6">
        {[
          { title: '22 Languages', subtitle: 'Voice transcription & Bhashini translation', icon: <Globe2 className="w-6 h-6 text-orange-400" /> },
          { title: '50+ Ministries', subtitle: 'AI auto-classification & routing', icon: <Building2 className="w-6 h-6 text-amber-400" /> },
          { title: '14-Day Auto Escalation', subtitle: 'Proactive appellate notice generator', icon: <Clock className="w-6 h-6 text-rose-400" /> },
          { title: '2G/Offline Support', subtitle: 'PWA IndexedDB local draft sync', icon: <ShieldCheck className="w-6 h-6 text-emerald-400" /> },
        ].map((item, idx) => (
          <div key={idx} className="glass-card p-6 rounded-2xl border border-slate-800 space-y-2 hover:border-slate-700 transition-all">
            <div className="p-3 bg-slate-950 rounded-xl w-fit border border-slate-800">{item.icon}</div>
            <h3 className="text-xl font-bold text-white">{item.title}</h3>
            <p className="text-xs text-slate-400">{item.subtitle}</p>
          </div>
        ))}
      </section>

      {/* Citizen Journey Guide */}
      <section className="space-y-8">
        <div className="text-center max-w-2xl mx-auto space-y-2">
          <h2 className="text-3xl font-extrabold text-white">How GrievanceGPT Works</h2>
          <p className="text-sm text-slate-400">4 simple steps to file and resolve your government complaint</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          {[
            { step: '01', title: 'Speak or Type', desc: 'Narrate your grievance in your native mother tongue via microphone.' },
            { step: '02', title: 'AI Classification', desc: 'GPT & NLP models identify the nodal ministry with confidence scoring.' },
            { step: '03', title: 'Formal Draft', desc: 'AI formats an official CPGRAMS legal petition for officer review.' },
            { step: '04', title: 'Track & Escalate', desc: 'Receive real-time SMS updates; auto-escalate if delayed over 14 days.' },
          ].map((s) => (
            <div key={s.step} className="glass-card p-6 rounded-2xl border border-slate-800 relative space-y-3">
              <span className="text-4xl font-black text-slate-800 absolute top-4 right-4">{s.step}</span>
              <h4 className="text-lg font-bold text-white relative z-10">{s.title}</h4>
              <p className="text-xs text-slate-400 leading-relaxed relative z-10">{s.desc}</p>
            </div>
          ))}
        </div>
      </section>

    </div>
  );
};
