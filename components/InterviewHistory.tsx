import React from 'react';
import type { Interview } from '../types';
import { LoadingSpinner } from './LoadingSpinner';

interface InterviewHistoryProps {
    interviews: Interview[];
    isLoading: boolean;
    onStartNew: () => void;
    onViewInterview: (interview: Interview) => void;
    isLocalMode: boolean;
}

const GuestModeWarning: React.FC = () => (
    <div className="bg-yellow-900/30 border border-yellow-700 text-yellow-300 text-sm rounded-lg p-3 mb-4 text-center">
        You are in guest mode. Your interview history will not be saved if you close this window.
    </div>
);


const InterviewHistory: React.FC<InterviewHistoryProps> = ({ interviews, isLoading, onStartNew, onViewInterview, isLocalMode }) => {

    const formatDate = (dateString: string) => {
        return new Date(dateString).toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'long',
            day: 'numeric'
        });
    }

    return (
        <div className="flex flex-col h-full p-6">
            <div className="flex justify-between items-center mb-6">
                <h2 className="text-2xl font-bold text-slate-100">Interview History</h2>
                <button
                    onClick={onStartNew}
                    className="px-5 py-2.5 bg-indigo-600 text-white font-semibold rounded-lg shadow-md hover:bg-indigo-500 transition-all duration-200 transform hover:scale-105"
                >
                    Start New Interview
                </button>
            </div>
            
            {isLocalMode && <GuestModeWarning />}

            {isLoading ? (
                <div className="flex-1 flex items-center justify-center">
                    <LoadingSpinner />
                </div>
            ) : interviews.length === 0 ? (
                <div className="flex-1 flex flex-col items-center justify-center text-center bg-slate-800/50 rounded-lg">
                    <h3 className="text-xl font-semibold text-slate-300">No interviews yet!</h3>
                    <p className="text-slate-400 mt-2">Click "Start New Interview" to begin your first session.</p>
                </div>
            ) : (
                <div className="flex-1 overflow-y-auto -mr-3 pr-3">
                    <ul className="space-y-3">
                        {interviews.map(interview => (
                            <li key={interview.id}>
                                <button
                                    onClick={() => onViewInterview(interview)}
                                    className="w-full text-left p-4 bg-slate-700/50 hover:bg-slate-700 rounded-lg transition-colors duration-200 flex justify-between items-center"
                                >
                                    <div>
                                        <p className="font-semibold text-slate-100">{interview.title || 'Tech Interview'}</p>
                                        <p className="text-sm text-slate-400">{formatDate(interview.created_at)}</p>
                                    </div>
                                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-slate-500" viewBox="0 0 20 20" fill="currentColor">
                                        <path fillRule="evenodd" d="M7.293 14.707a1 1 0 010-1.414L10.586 10 7.293 6.707a1 1 0 011.414-1.414l4 4a1 1 0 010 1.414l-4 4a1 1 0 01-1.414 0z" clipRule="evenodd" />
                                    </svg>
                                </button>
                            </li>
                        ))}
                    </ul>
                </div>
            )}
        </div>
    );
};

export default InterviewHistory;
