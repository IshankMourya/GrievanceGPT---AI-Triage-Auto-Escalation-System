import React, { useState, useEffect } from 'react';
import { ShieldCheck, RefreshCw, Filter, CheckCircle, Clock, AlertTriangle, FileText, Activity } from 'lucide-react';
import { grievanceService } from '../services/grievances';
import { Grievance } from '../types/grievance';
import { Button } from '../components/common/Button';
import { formatDate } from '../utils/formatters';
import { STATUS_COLORS } from '../utils/constants';

export const AdminDashboard: React.FC = () => {
  const [grievances, setGrievances] = useState<Grievance[]>([]);
  const [metrics, setMetrics] = useState<any>(null);
  const [statusFilter, setStatusFilter] = useState<string>('');
  const [isLoading, setIsLoading] = useState(false);
  const [selectedGrievance, setSelectedGrievance] = useState<Grievance | null>(null);
  const [newStatus, setNewStatus] = useState<string>('In Progress');
  const [adminNotes, setAdminNotes] = useState<string>('');
  const [isUpdating, setIsUpdating] = useState(false);

  const loadData = async () => {
    setIsLoading(true);
    try {
      const [list, m] = await Promise.all([
        grievanceService.getAllGrievancesAdmin(statusFilter || undefined),
        grievanceService.getAdminMetrics()
      ]);
      setGrievances(list);
      setMetrics(m);
    } catch (err) {
      console.error('Failed to load admin dashboard data:', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [statusFilter]);

  const handleUpdateStatus = async () => {
    if (!selectedGrievance) return;
    setIsUpdating(true);
    try {
      await grievanceService.updateStatusAdmin(selectedGrievance.id, newStatus, adminNotes);
      setSelectedGrievance(null);
      setAdminNotes('');
      loadData();
    } catch (err) {
      console.error(err);
    } finally {
      setIsUpdating(false);
    }
  };

  return (
    <div className="space-y-8 py-6">
      
      {/* Admin Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 glass-panel p-6 rounded-2xl border border-slate-800">
        <div>
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-6 h-6 text-orange-400" />
            <h1 className="text-2xl font-black text-white">Nodal Officer Dashboard</h1>
            <span className="bg-orange-500/20 text-orange-400 text-xs px-2.5 py-0.5 rounded-full border border-orange-500/30 font-semibold">
              Demo Admin
            </span>
          </div>
          <p className="text-xs text-slate-400 mt-1">Review incoming grievances, update status, and manage auto-escalation notices.</p>
        </div>

        <Button variant="outline" size="sm" onClick={loadData} isLoading={isLoading} icon={<RefreshCw className="w-4 h-4" />}>
          Refresh Metrics
        </Button>
      </div>

      {/* Metrics Cards */}
      {metrics && (
        <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
          <div className="glass-card p-4 rounded-xl border border-slate-800 space-y-1">
            <span className="text-[10px] uppercase font-bold text-slate-500">Total Grievances</span>
            <p className="text-2xl font-black text-white">{metrics.total_grievances}</p>
          </div>
          <div className="glass-card p-4 rounded-xl border border-amber-500/20 bg-amber-500/5 space-y-1">
            <span className="text-[10px] uppercase font-bold text-amber-400">Pending</span>
            <p className="text-2xl font-black text-amber-300">{metrics.pending_count}</p>
          </div>
          <div className="glass-card p-4 rounded-xl border border-indigo-500/20 bg-indigo-500/5 space-y-1">
            <span className="text-[10px] uppercase font-bold text-indigo-400">In Progress</span>
            <p className="text-2xl font-black text-indigo-300">{metrics.in_progress_count}</p>
          </div>
          <div className="glass-card p-4 rounded-xl border border-emerald-500/20 bg-emerald-500/5 space-y-1">
            <span className="text-[10px] uppercase font-bold text-emerald-400">Resolved</span>
            <p className="text-2xl font-black text-emerald-300">{metrics.resolved_count}</p>
          </div>
          <div className="glass-card p-4 rounded-xl border border-rose-500/20 bg-rose-500/5 space-y-1">
            <span className="text-[10px] uppercase font-bold text-rose-400">Auto Escalated</span>
            <p className="text-2xl font-black text-rose-300">{metrics.escalated_count}</p>
          </div>
        </div>
      )}

      {/* Grievances List & Filter */}
      <div className="glass-card p-6 rounded-2xl border border-slate-800 space-y-4">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-slate-800 pb-4">
          <h3 className="font-bold text-slate-100 flex items-center gap-2">
            <FileText className="w-5 h-5 text-orange-400" />
            Registered Citizen Grievances
          </h3>

          <div className="flex items-center gap-2 text-xs">
            <Filter className="w-4 h-4 text-slate-400" />
            <span className="text-slate-400 font-medium">Filter Status:</span>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="bg-slate-900 border border-slate-700 text-slate-200 rounded-lg px-3 py-1.5 focus:outline-none"
            >
              <option value="">All Statuses</option>
              <option value="Pending">Pending</option>
              <option value="In Progress">In Progress</option>
              <option value="Resolved">Resolved</option>
              <option value="Escalated">Escalated</option>
            </select>
          </div>
        </div>

        {/* Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm text-slate-300">
            <thead className="bg-slate-950 text-xs uppercase text-slate-400 font-semibold border-b border-slate-800">
              <tr>
                <th className="py-3 px-4">Registration ID</th>
                <th className="py-3 px-4">Department</th>
                <th className="py-3 px-4">Subject</th>
                <th className="py-3 px-4">Filed Date</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60">
              {grievances.map((g) => (
                <tr key={g.id} className="hover:bg-slate-800/40 transition-colors">
                  <td className="py-3 px-4 font-mono font-bold text-white">{g.registration_number}</td>
                  <td className="py-3 px-4 text-xs font-semibold">{g.department?.name_en || 'General'}</td>
                  <td className="py-3 px-4 max-w-xs truncate">{g.subject}</td>
                  <td className="py-3 px-4 text-xs">{formatDate(g.filed_date)}</td>
                  <td className="py-3 px-4">
                    <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold border ${STATUS_COLORS[g.status]}`}>
                      {g.status}
                    </span>
                  </td>
                  <td className="py-3 px-4 text-right">
                    <Button size="sm" variant="outline" onClick={() => setSelectedGrievance(g)}>
                      Update Status
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Update Status Drawer Modal */}
      {selectedGrievance && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md">
          <div className="bg-slate-900 border border-slate-700 p-6 rounded-2xl max-w-xl w-full space-y-4">
            <h3 className="text-lg font-bold text-white">
              Update Status: {selectedGrievance.registration_number}
            </h3>

            <div className="space-y-3">
              <div>
                <label className="block text-xs font-semibold text-slate-400 mb-1">Select New Status</label>
                <select
                  value={newStatus}
                  onChange={(e) => setNewStatus(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-700 text-slate-100 rounded-lg p-2.5 text-sm"
                >
                  <option value="Assigned">Assigned</option>
                  <option value="In Progress">In Progress</option>
                  <option value="Resolved">Resolved</option>
                  <option value="Escalated">Escalated</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-400 mb-1">Internal Nodal Notes</label>
                <textarea
                  rows={4}
                  value={adminNotes}
                  onChange={(e) => setAdminNotes(e.target.value)}
                  placeholder="e.g. Officer assigned to site inspection. Water supply restored."
                  className="w-full bg-slate-950 border border-slate-700 text-slate-100 rounded-lg p-2.5 text-sm"
                />
              </div>
            </div>

            <div className="flex justify-end gap-3 pt-2">
              <Button variant="outline" onClick={() => setSelectedGrievance(null)}>Cancel</Button>
              <Button variant="primary" onClick={handleUpdateStatus} isLoading={isUpdating}>Save Changes</Button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};
