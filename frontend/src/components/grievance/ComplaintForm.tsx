import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { FileText, Send, Paperclip, CheckCircle2, Sparkles, AlertCircle, Edit3 } from 'lucide-react';
import { VoiceInput } from './VoiceInput';
import { DepartmentSelector } from './DepartmentSelector';
import { Button } from '../common/Button';
import { Input } from '../common/Input';
import { aiService } from '../../services/ai';
import { grievanceService } from '../../services/grievances';
import { Department, AIClassificationResult } from '../../types/grievance';

export const ComplaintForm: React.FC = () => {
  const navigate = useNavigate();
  
  // Step State
  const [step, setStep] = useState<number>(1);
  const [language, setLanguage] = useState<string>('en');
  const [subject, setSubject] = useState<string>('');
  const [description, setDescription] = useState<string>('');
  const [departments, setDepartments] = useState<Department[]>([]);
  const [selectedDeptId, setSelectedDeptId] = useState<string>('');
  const [aiResult, setAiResult] = useState<AIClassificationResult | null>(null);
  const [isClassifying, setIsClassifying] = useState<boolean>(false);
  const [formalDraft, setFormalDraft] = useState<string>('');
  const [isGeneratingDraft, setIsGeneratingDraft] = useState<boolean>(false);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [attachments, setAttachments] = useState<Array<{ file_name: string; file_url: string }>>([]);

  useEffect(() => {
    aiService.getDepartments().then(setDepartments).catch(console.error);
  }, []);

  // Run AI classification when description changes (debounced)
  useEffect(() => {
    if (!description || description.length < 15) return;
    const timer = setTimeout(async () => {
      setIsClassifying(true);
      try {
        const res = await aiService.classifyComplaint(description, language);
        setAiResult(res);
        if (res.department_id) {
          setSelectedDeptId(res.department_id);
        }
      } catch (err) {
        console.error('Classification error:', err);
      } finally {
        setIsClassifying(false);
      }
    }, 800);
    return () => clearTimeout(timer);
  }, [description, language]);

  const handleGenerateDraft = async () => {
    if (!description) return;
    setIsGeneratingDraft(true);
    setError(null);
    try {
      const selectedDept = departments.find((d) => d.id === selectedDeptId);
      const deptName = selectedDept ? selectedDept.name_en : 'Ministry / Nodal Officer';
      const user = JSON.parse(localStorage.getItem('grievance_user') || '{}');
      const draftRes = await aiService.generateDraft(description, deptName, user.name || 'Citizen');
      setFormalDraft(draftRes.formal_draft);
      setStep(2);
    } catch (err: any) {
      setError(err.response?.data?.detail || 'Failed to generate formal petition draft.');
    } finally {
      setIsGeneratingDraft(false);
    }
  };

  const handleSubmit = async () => {
    if (!subject || !description) {
      setError('Please provide subject and description.');
      return;
    }
    setIsSubmitting(true);
    setError(null);
    try {
      const created = await grievanceService.createGrievance({
        subject: subject || description.slice(0, 60),
        description: description,
        department_id: selectedDeptId,
        language: language,
        attachments: attachments
      });
      navigate(`/track?registration_number=${created.registration_number}`);
    } catch (err: any) {
      setError(err.response?.data?.detail || 'Submission failed. Please check your credentials.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setAttachments((prev) => [
        ...prev,
        {
          file_name: file.name,
          file_url: `https://storage.grievancegpt.gov.in/uploads/${file.name}`
        }
      ]);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      
      {/* Wizard Progress Bar */}
      <div className="flex items-center justify-between glass-panel p-4 rounded-xl border border-slate-800 text-xs font-semibold">
        <div className={`flex items-center gap-2 ${step >= 1 ? 'text-orange-400' : 'text-slate-500'}`}>
          <span className="w-6 h-6 rounded-full border flex items-center justify-center border-current">1</span>
          <span>Narrative & AI Routing</span>
        </div>
        <div className="h-0.5 flex-1 bg-slate-800 mx-4" />
        <div className={`flex items-center gap-2 ${step >= 2 ? 'text-orange-400' : 'text-slate-500'}`}>
          <span className="w-6 h-6 rounded-full border flex items-center justify-center border-current">2</span>
          <span>Review Formal Petition & Submit</span>
        </div>
      </div>

      {error && (
        <div className="flex items-center gap-2 p-4 bg-rose-500/10 border border-rose-500/30 rounded-xl text-sm text-rose-300">
          <AlertCircle className="w-5 h-5 text-rose-400 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {step === 1 && (
        <div className="space-y-6 animate-fadeIn">
          {/* Step 1: Subject + Voice/Text Narrative */}
          <div className="glass-card p-6 rounded-2xl border border-slate-800 space-y-4">
            <h2 className="text-xl font-bold text-white flex items-center gap-2">
              <FileText className="w-5 h-5 text-orange-400" />
              File Citizen Grievance
            </h2>

            <Input
              label="Subject / Summary of Issue"
              placeholder="e.g. Delayed passport police verification or Railway coach water issue"
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
            />
          </div>

          <VoiceInput
            onTranscriptChange={(text) => {
              setDescription(text);
              if (!subject && text) {
                setSubject(text.slice(0, 70));
              }
            }}
            selectedLanguage={language}
            onLanguageChange={setLanguage}
          />

          <DepartmentSelector
            departments={departments}
            selectedDeptId={selectedDeptId}
            onSelectDepartment={setSelectedDeptId}
            aiResult={aiResult}
            isClassifying={isClassifying}
          />

          {/* Attachment Upload Option */}
          <div className="glass-card p-6 rounded-2xl border border-slate-800 space-y-3">
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-300 flex items-center gap-2">
              <Paperclip className="w-4 h-4 text-orange-400" />
              Supporting Evidence Attachments (Optional - Max 5 files)
            </label>
            <input
              type="file"
              onChange={handleFileUpload}
              className="block w-full text-sm text-slate-400 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-xs file:font-semibold file:bg-slate-800 file:text-orange-400 hover:file:bg-slate-700 cursor-pointer"
            />
            {attachments.length > 0 && (
              <div className="flex flex-wrap gap-2 pt-2">
                {attachments.map((att, idx) => (
                  <span key={idx} className="text-xs bg-slate-800 border border-slate-700 px-3 py-1 rounded-lg text-slate-300">
                    📎 {att.file_name}
                  </span>
                ))}
              </div>
            )}
          </div>

          <div className="flex justify-end pt-4">
            <Button
              variant="primary"
              size="lg"
              onClick={handleGenerateDraft}
              isLoading={isGeneratingDraft}
              disabled={!description || description.length < 10}
              icon={<Sparkles className="w-5 h-5" />}
            >
              Generate AI Formal Petition
            </Button>
          </div>
        </div>
      )}

      {step === 2 && (
        <div className="space-y-6 animate-fadeIn">
          {/* Step 2: Formal Draft Preview & Edit */}
          <div className="glass-card p-6 rounded-2xl border border-slate-800 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div className="flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-emerald-400" />
                <h3 className="font-bold text-white">Review Formal CPGRAMS Petition</h3>
              </div>
              <span className="text-xs text-slate-400 flex items-center gap-1">
                <Edit3 className="w-3.5 h-3.5" /> Editable Draft
              </span>
            </div>

            <textarea
              rows={12}
              value={formalDraft}
              onChange={(e) => setFormalDraft(e.target.value)}
              className="w-full bg-slate-950 border border-slate-700 rounded-xl p-4 font-mono text-sm text-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-500 leading-relaxed shadow-inner"
            />
          </div>

          <div className="flex items-center justify-between pt-4">
            <Button variant="outline" onClick={() => setStep(1)}>
              ← Back to Edit Narrative
            </Button>

            <Button
              variant="primary"
              size="lg"
              onClick={handleSubmit}
              isLoading={isSubmitting}
              icon={<Send className="w-5 h-5" />}
            >
              Submit Grievance Now
            </Button>
          </div>
        </div>
      )}

    </div>
  );
};
