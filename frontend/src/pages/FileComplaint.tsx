import React from 'react';
import { ComplaintForm } from '../components/grievance/ComplaintForm';

export const FileComplaint: React.FC = () => {
  return (
    <div className="py-8 space-y-6">
      <div className="text-center max-w-2xl mx-auto space-y-2">
        <h1 className="text-3xl font-black text-white">File A Government Grievance</h1>
        <p className="text-sm text-slate-400">
          Use voice or text in any Indian language. Our AI system will classify, route, and draft your petition.
        </p>
      </div>
      <ComplaintForm />
    </div>
  );
};
