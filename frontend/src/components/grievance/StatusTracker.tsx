import React, { useState } from 'react';
import { 
  CheckCircle2, 
  Clock, 
  AlertTriangle, 
  ArrowUpRight, 
  Calendar, 
  Building, 
  FileText, 
  Download,
  AlertCircle,
  ShieldAlert
} from 'lucide-react';
import { Grievance } from '../../types/grievance';
import { formatDate, formatRelativeDays } from '../../utils/formatters';
import { STATUS_COLORS } from '../../utils/constants';
import { Button } from '../common/Button';
import { Modal } from '../common/Modal';
import { grievanceService } from '../../services/grievances';

interface StatusTrackerProps {
  grievance: Grievance;
  onRefresh?: () => void;
}

export const StatusTracker: React.FC<StatusTrackerProps> = ({ grievance, onRefresh }) => {
  const [isEscalating, setIsEscalating] = useState(false);
  const [escalationReason, setEscalationReason] = useState('');
  const [showEscalationModal, setShowEscalationModal] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const daysPending = formatRelativeDays(grievance.filed_date);
  const isOverdue = daysPending >= 14 && grievance.status !== 'Resolved';

  const steps = ['Pending', 'Assigned', 'In Progress', 'Resolved'];
  const currentStepIndex = steps.indexOf(grievance.status === 'Escalated' ? 'In Progress' : grievance.status);

  const handleEscalate = async () => {
    if (!escalationReason) {
      setError('Please enter reason for escalation.');
      return;
    }
    setIsEscalating(true);
    setError(null);
    try {
      await grievanceService.escalateGrievance(grievance.id, escalationReason);
      setShowEscalationModal(false);
      if (onRefresh) onRefresh();
    } catch (err: any) {
      setError(err.response?.data?.detail || 'Escalation failed.');
    } finally {
      setIsEscalating(false);
    }
  };

  return (
    <div className="space-y-6">
      
      {/* Header Summary Card */}
      <div className="glass-card p-6 rounded-2xl border border-slate-800 space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-800/80 pb-4">
          <div>
            <div className="flex items-center gap-3">
              <h2 className="text-2xl font-black tracking-tight text-white">{grievance.registration_number}</h2>
              <span className={`px-3 py-1 rounded-full text-xs font-bold border ${STATUS_COLORS[grievance.status] || 'bg-slate-800'}`}>
                {grievance.status}
              </span>
            </div>
            <p className="text-sm font-medium text-slate-300 mt-1">{grievance.subject}</p>
          </div>

          {/* Action: Manual Escalation if >14 days */}
          {isOverdue && grievance.status !== 'Escalated' && (
            <Button
              variant="danger"
              size="md"
              onClick={() => setShowEscalationModal(true)}
              icon={<ShieldAlert className="w-4 h-4" />}
            >
              Escalate Grievance (Overdue)
            </Button>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
          <div className="flex items-center gap-2 text-slate-300">
            <Building className="w-4 h-4 text-orange-400" />
            <div>
              <span className="text-slate-500 block text-[10px] uppercase font-semibold">Department</span>
              <span className="font-bold">{grievance.department?.name_en || 'Assigned Nodal Department'}</span>
            </div>
          </div>

          <div className="flex items-center gap-2 text-slate-300">
            <Calendar className="w-4 h-4 text-amber-400" />
            <div>
              <span className="text-slate-500 block text-[10px] uppercase font-semibold">Filed Date</span>
              <span className="font-bold">{formatDate(grievance.filed_date)}</span>
            </div>
          </div>

          <div className="flex items-center gap-2 text-slate-300">
            <Clock className="w-4 h-4 text-emerald-400" />
            <div>
              <span className="text-slate-500 block text-[10px] uppercase font-semibold">Expected Resolution</span>
              <span className="font-bold text-emerald-300">{formatDate(grievance.expected_resolution_date)}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Visual Lifecycle Stepper */}
      <div className="glass-card p-6 rounded-2xl border border-slate-800 space-y-6">
        <h3 className="text-sm font-bold text-slate-200 uppercase tracking-wider">Resolution Lifecycle Timeline</h3>

        <div className="relative flex items-center justify-between">
          <div className="absolute left-0 top-1/2 -translate-y-1/2 w-full h-1 bg-slate-800 -z-0" />
          
          {steps.map((st, idx) => {
            const isCompleted = idx <= currentStepIndex;
            const isCurrent = idx === currentStepIndex;
            return (
              <div key={st} className="relative z-10 flex flex-col items-center gap-2">
                <div
                  className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-xs transition-all ${
                    isCompleted
                      ? 'bg-emerald-500 text-white shadow-lg shadow-emerald-500/20'
                      : 'bg-slate-900 border border-slate-700 text-slate-500'
                  } ${isCurrent ? 'ring-4 ring-orange-500/30 border-orange-500' : ''}`}
                >
                  {isCompleted ? <CheckCircle2 className="w-5 h-5" /> : idx + 1}
                </div>
                <span className={`text-xs font-semibold ${isCompleted ? 'text-white' : 'text-slate-500'}`}>
                  {st}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Escalation Letter Section (If Escalated) */}
      {grievance.status === 'Escalated' && (
        <div className="glass-card p-6 rounded-2xl border border-rose-500/30 bg-rose-950/20 space-y-4">
          <div className="flex items-center justify-between border-b border-rose-500/20 pb-3">
            <div className="flex items-center gap-2">
              <ShieldAlert className="w-5 h-5 text-rose-400" />
              <h3 className="font-bold text-rose-200">Formal Appellate Escalation Notice Issued</h3>
            </div>
            <button
              onClick={() => window.print()}
              className="text-xs bg-rose-500/20 hover:bg-rose-500/30 text-rose-300 px-3 py-1.5 rounded-lg flex items-center gap-1.5 font-medium border border-rose-500/30 cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" /> Download Notice PDF
            </button>
          </div>

          <pre className="whitespace-pre-wrap font-mono text-xs text-rose-100 bg-slate-950/80 p-4 rounded-xl border border-rose-500/20 leading-relaxed">
            {grievance.escalation_letter || 'Appellate notice dispatched to Nodal Secretary.'}
          </pre>
        </div>
      )}

      {/* Grievance Narrative Details */}
      <div className="glass-card p-6 rounded-2xl border border-slate-800 space-y-3">
        <h4 className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Submitted Narrative & Petition Draft</h4>
        <p className="text-sm text-slate-200 leading-relaxed bg-slate-950 p-4 rounded-xl border border-slate-800">
          {grievance.formal_draft || grievance.description}
        </p>
      </div>

      {/* Escalation Modal */}
      <Modal isOpen={showEscalationModal} onClose={() => setShowEscalationModal(false)} title="Escalate Overdue Grievance">
        <div className="space-y-4">
          <p className="text-sm text-slate-300">
            This grievance has exceeded the 14-day service benchmark without resolution. Submitting this form will issue a formal Appellate Escalation Notice to the Nodal Secretary.
          </p>

          {error && <p className="text-xs text-rose-400">{error}</p>}

          <div className="space-y-1.5">
            <label className="block text-xs font-semibold text-slate-300">Escalation Reason / Additional Details</label>
            <textarea
              rows={4}
              value={escalationReason}
              onChange={(e) => setEscalationReason(e.target.value)}
              placeholder="e.g. No status update or communication received from department for 14 days."
              className="w-full bg-slate-950 border border-slate-700 rounded-xl p-3 text-sm text-slate-100"
            />
          </div>

          <div className="flex justify-end gap-3 pt-4">
            <Button variant="outline" onClick={() => setShowEscalationModal(false)}>Cancel</Button>
            <Button variant="danger" onClick={handleEscalate} isLoading={isEscalating}>Issue Formal Escalation</Button>
          </div>
        </div>
      </Modal>

    </div>
  );
};
