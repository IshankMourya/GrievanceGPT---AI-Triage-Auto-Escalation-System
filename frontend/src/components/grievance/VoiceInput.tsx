import React, { useState } from 'react';
import { Mic, MicOff, Volume2, Sparkles, AlertCircle, RefreshCw } from 'lucide-react';
import { useVoiceInput } from '../../hooks/useVoiceInput';
import { LANGUAGES } from '../../utils/constants';
import { Button } from '../common/Button';

interface VoiceInputProps {
  onTranscriptChange: (text: string) => void;
  selectedLanguage: string;
  onLanguageChange: (lang: string) => void;
}

export const VoiceInput: React.FC<VoiceInputProps> = ({
  onTranscriptChange,
  selectedLanguage,
  onLanguageChange,
}) => {
  const {
    isListening,
    transcript,
    error,
    startListening,
    stopListening,
    clearTranscript,
    setTranscript
  } = useVoiceInput({
    language: selectedLanguage === 'hi' ? 'hi-IN' : selectedLanguage === 'ta' ? 'ta-IN' : 'en-IN',
    onTranscript: (t) => onTranscriptChange(t)
  });

  const handleTextChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const val = e.target.value;
    setTranscript(val);
    onTranscriptChange(val);
  };

  return (
    <div className="glass-card p-6 rounded-2xl border border-slate-800 space-y-5">
      {/* Voice Controls Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-slate-800/80 pb-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-orange-500/10 border border-orange-500/20 flex items-center justify-center text-orange-400">
            <Mic className="w-5 h-5" />
          </div>
          <div>
            <h3 className="font-bold text-slate-100 flex items-center gap-2">
              Speak Your Complaint
              <span className="bg-emerald-500/20 text-emerald-400 text-[10px] px-2 py-0.5 rounded-full font-semibold border border-emerald-500/30">
                22 Indian Languages
              </span>
            </h3>
            <p className="text-xs text-slate-400">Tap microphone to speak or type in any Indian language.</p>
          </div>
        </div>

        {/* Audio Language Selection */}
        <div className="flex items-center gap-2 bg-slate-900 border border-slate-700/80 rounded-lg px-3 py-1.5 text-xs">
          <Volume2 className="w-3.5 h-3.5 text-orange-400" />
          <span className="text-slate-400 font-medium">Spoken Language:</span>
          <select
            value={selectedLanguage}
            onChange={(e) => onLanguageChange(e.target.value)}
            className="bg-transparent text-slate-100 font-semibold focus:outline-none cursor-pointer"
          >
            {LANGUAGES.map((l) => (
              <option key={l.code} value={l.code} className="bg-slate-900 text-slate-100">
                {l.native} ({l.name})
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Mic Animation Button & Pulse */}
      <div className="flex flex-col items-center justify-center py-6 bg-slate-950/50 rounded-xl border border-slate-800/60 relative overflow-hidden">
        <button
          type="button"
          onClick={isListening ? stopListening : startListening}
          className={`relative z-10 w-24 h-24 rounded-full flex flex-col items-center justify-center transition-all duration-300 shadow-2xl cursor-pointer ${
            isListening
              ? 'bg-gradient-to-tr from-rose-600 to-amber-600 text-white animate-pulse scale-105 shadow-rose-500/30'
              : 'bg-gradient-to-tr from-orange-500 to-amber-500 text-white hover:scale-105 shadow-orange-500/30'
          }`}
        >
          {isListening ? (
            <>
              <MicOff className="w-8 h-8 animate-bounce" />
              <span className="text-[10px] font-bold mt-1">STOP</span>
            </>
          ) : (
            <>
              <Mic className="w-8 h-8" />
              <span className="text-[10px] font-bold mt-1">TAP TO SPEAK</span>
            </>
          )}
        </button>

        {/* Audio Wave Visualizer Simulation when recording */}
        {isListening && (
          <div className="flex items-center gap-1.5 mt-4">
            <div className="w-1.5 h-6 bg-orange-400 rounded-full animate-wave" style={{ animationDelay: '0ms' }} />
            <div className="w-1.5 h-10 bg-amber-400 rounded-full animate-wave" style={{ animationDelay: '150ms' }} />
            <div className="w-1.5 h-14 bg-emerald-400 rounded-full animate-wave" style={{ animationDelay: '300ms' }} />
            <div className="w-1.5 h-8 bg-amber-400 rounded-full animate-wave" style={{ animationDelay: '450ms' }} />
            <div className="w-1.5 h-5 bg-orange-400 rounded-full animate-wave" style={{ animationDelay: '600ms' }} />
          </div>
        )}

        <p className="text-xs font-medium text-slate-400 mt-3">
          {isListening ? '🎙️ Listening... Speak your problem clearly' : 'Click the microphone button to start recording'}
        </p>
      </div>

      {error && (
        <div className="flex items-center gap-2 p-3 bg-rose-500/10 border border-rose-500/20 rounded-lg text-xs text-rose-300">
          <AlertCircle className="w-4 h-4 text-rose-400 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Transcript Live Textarea */}
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <label className="text-xs font-semibold uppercase tracking-wider text-slate-300 flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5 text-orange-400" />
            Transcribed / Typed Narrative
          </label>
          {transcript && (
            <button
              type="button"
              onClick={clearTranscript}
              className="text-xs text-slate-400 hover:text-slate-200 flex items-center gap-1"
            >
              <RefreshCw className="w-3 h-3" /> Clear Text
            </button>
          )}
        </div>
        <textarea
          rows={4}
          value={transcript}
          onChange={handleTextChange}
          placeholder="Your spoken or typed grievance will appear here... (e.g. Train #12301 coach cleaniness issue or passport delay)"
          className="w-full bg-slate-900 border border-slate-700/80 rounded-xl p-3.5 text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-orange-500"
        />
      </div>
    </div>
  );
};
