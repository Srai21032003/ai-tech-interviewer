import React, { useState } from 'react';

interface JobUploadProps {
  onStart: (jobDescription: string) => void;
  onBack: () => void;
}

export const JobUpload: React.FC<JobUploadProps> = ({ onStart, onBack }) => {
  const [jobDescription, setJobDescription] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (jobDescription.trim()) {
      onStart(jobDescription);
    }
  };

  return (
    <div className="flex flex-col items-center justify-center h-full p-6 sm:p-10 text-center bg-slate-800">
      <div className="w-full max-w-xl">
        <button onClick={onBack} className="text-sm text-slate-400 hover:text-slate-200 transition-colors mb-6 flex items-center gap-2 mx-auto">
          <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor">
            <path fillRule="evenodd" d="M12.707 5.293a1 1 0 010 1.414L9.414 10l3.293 3.293a1 1 0 01-1.414 1.414l-4-4a1 1 0 010-1.414l4-4a1 1 0 011.414 0z" clipRule="evenodd" />
          </svg>
          Back to History
        </button>
        <h2 className="text-3xl font-bold text-slate-100 mb-2">Start a New Interview</h2>
        <p className="text-slate-400 mb-8">
          Paste a job description below to start a personalized interview session with our AI.
        </p>
        <form onSubmit={handleSubmit} className="w-full">
          <textarea
            value={jobDescription}
            onChange={(e) => setJobDescription(e.target.value)}
            placeholder="Paste job description here..."
            className="w-full h-48 p-4 text-sm bg-slate-900 border border-slate-700 rounded-lg resize-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-shadow text-slate-300 placeholder-slate-500"
            aria-label="Job Description Input"
          />
          <button
            type="submit"
            disabled={!jobDescription.trim()}
            className="mt-6 w-full sm:w-auto px-8 py-3 bg-indigo-600 text-white font-semibold rounded-lg shadow-md hover:bg-indigo-500 disabled:bg-slate-600 disabled:cursor-not-allowed transition-all duration-200 transform hover:scale-105 disabled:scale-100"
          >
            Start Interview
          </button>
        </form>
      </div>
    </div>
  );
};