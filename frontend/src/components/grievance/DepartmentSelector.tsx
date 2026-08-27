import React from 'react';
import { Building2, Sparkles, CheckCircle2, ChevronRight } from 'lucide-react';
import { Department, AIClassificationResult } from '../../types/grievance';

interface DepartmentSelectorProps {
  departments: Department[];
  selectedDeptId?: string;
  onSelectDepartment: (deptId: string) => void;
  aiResult?: AIClassificationResult | null;
  isClassifying?: boolean;
}

export const DepartmentSelector: React.FC<DepartmentSelectorProps> = ({
  departments,
  selectedDeptId,
  onSelectDepartment,
  aiResult,
  isClassifying,
}) => {
  return (
    <div className="glass-card p-6 rounded-2xl border border-slate-800 space-y-4">
      <div className="flex items-center gap-2">
        <Building2 className="w-5 h-5 text-orange-400" />
        <h3 className="font-bold text-slate-100">Government Department Mapping</h3>
      </div>

      {/* AI Recommendation Banner */}
      {isClassifying && (
        <div className="flex items-center gap-3 p-4 bg-orange-500/10 border border-orange-500/30 rounded-xl animate-pulse text-xs text-orange-300">
          <Sparkles className="w-5 h-5 animate-spin" />
          <span>AI is analyzing complaint description and evaluating 50+ government department categories...</span>
        </div>
      )}

      {aiResult && !isClassifying && (
        <div className="p-4 bg-gradient-to-r from-slate-900 to-slate-950 border border-emerald-500/30 rounded-xl space-y-2 shadow-lg">
          <div className="flex items-center justify-between">
            <span className="flex items-center gap-1.5 text-xs font-bold text-emerald-400">
              <Sparkles className="w-4 h-4 text-emerald-400" />
              AI Auto Classification Suggestion
            </span>
            <span className="bg-emerald-500/20 text-emerald-300 text-[11px] font-bold px-2 py-0.5 rounded-full border border-emerald-500/30">
              {Math.round(aiResult.confidence_score * 100)}% Confidence
            </span>
          </div>

          <div className="text-base font-bold text-white flex items-center gap-2">
            {aiResult.department_name}
            {selectedDeptId === aiResult.department_id && (
              <CheckCircle2 className="w-4 h-4 text-emerald-400" />
            )}
          </div>

          <p className="text-xs text-slate-400">{aiResult.reasoning}</p>

          {aiResult.keywords && aiResult.keywords.length > 0 && (
            <div className="flex items-center gap-1.5 pt-1">
              <span className="text-[10px] text-slate-500 uppercase font-semibold">Matched Keywords:</span>
              <div className="flex flex-wrap gap-1">
                {aiResult.keywords.map((kw, i) => (
                  <span key={i} className="text-[10px] bg-slate-800 text-slate-300 px-2 py-0.5 rounded font-mono">
                    {kw}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Manual Department Select Dropdown */}
      <div className="space-y-1.5 pt-2">
        <label className="block text-xs font-semibold uppercase tracking-wider text-slate-300">
          Or Select Department Manually:
        </label>
        <select
          value={selectedDeptId || ''}
          onChange={(e) => onSelectDepartment(e.target.value)}
          className="w-full bg-slate-900 border border-slate-700/80 rounded-xl p-3 text-sm text-slate-100 focus:outline-none focus:ring-2 focus:ring-orange-500"
        >
          <option value="">-- Choose Nodal Ministry / Department --</option>
          {departments.map((d) => (
            <option key={d.id} value={d.id} className="bg-slate-900 text-slate-100">
              {d.name_en} ({d.code})
            </option>
          ))}
        </select>
      </div>
    </div>
  );
};
