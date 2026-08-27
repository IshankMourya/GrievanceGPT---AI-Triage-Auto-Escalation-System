import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search, Loader2, AlertCircle } from 'lucide-react';
import { StatusTracker } from '../components/grievance/StatusTracker';
import { grievanceService } from '../services/grievances';
import { Grievance } from '../types/grievance';
import { Button } from '../components/common/Button';
import { Input } from '../components/common/Input';

export const TrackStatus: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const regFromUrl = searchParams.get('registration_number') || '';
  
  const [regInput, setRegInput] = useState(regFromUrl);
  const [grievance, setGrievance] = useState<Grievance | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchStatus = async (regNum: string) => {
    if (!regNum) return;
    setIsLoading(true);
    setError(null);
    try {
      const result = await grievanceService.trackPublicGrievance(regNum);
      setGrievance(result);
    } catch (err: any) {
      setError(err.response?.data?.detail || `No grievance found with registration ID '${regNum}'.`);
      setGrievance(null);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (regFromUrl) {
      fetchStatus(regFromUrl);
    }
  }, [regFromUrl]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (regInput) {
      setSearchParams({ registration_number: regInput.trim() });
      fetchStatus(regInput.trim());
    }
  };

  return (
    <div className="max-w-4xl mx-auto py-8 space-y-8">
      <div className="text-center space-y-2">
        <h1 className="text-3xl font-black text-white">Track Grievance Status</h1>
        <p className="text-sm text-slate-400">Search by CPGRAMS registration ID to check live resolution timeline</p>
      </div>

      <div className="glass-card p-6 rounded-2xl border border-slate-800">
        <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row items-center gap-3">
          <div className="flex-1 w-full">
            <Input
              placeholder="e.g. CPGRAMS-2026-881920"
              value={regInput}
              onChange={(e) => setRegInput(e.target.value)}
              icon={<Search className="w-4 h-4 text-orange-400" />}
            />
          </div>
          <Button type="submit" variant="primary" isLoading={isLoading} className="w-full sm:w-auto">
            Search Status
          </Button>
        </form>
      </div>

      {error && (
        <div className="flex items-center gap-2 p-4 bg-rose-500/10 border border-rose-500/30 rounded-xl text-sm text-rose-300">
          <AlertCircle className="w-5 h-5 text-rose-400 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {isLoading && (
        <div className="flex flex-col items-center justify-center py-12 space-y-3">
          <Loader2 className="w-8 h-8 text-orange-400 animate-spin" />
          <p className="text-xs text-slate-400">Fetching live status from CPGRAMS database...</p>
        </div>
      )}

      {grievance && !isLoading && (
        <StatusTracker grievance={grievance} onRefresh={() => fetchStatus(grievance.registration_number)} />
      )}
    </div>
  );
};
