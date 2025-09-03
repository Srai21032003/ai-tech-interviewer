import React from 'react';
import { BotIcon } from './IconComponents';

interface HeaderProps {
    onRestart: () => void;
    showRestart: boolean;
    isAuthenticated: boolean;
    onSignOut: () => void;
}

export const Header: React.FC<HeaderProps> = ({ onRestart, showRestart, isAuthenticated, onSignOut }) => {
    return (
        <header className="flex items-center justify-between p-4 border-b border-slate-700 bg-slate-800/80 backdrop-blur-sm z-10 shrink-0">
            <div className="flex items-center gap-3">
                <div className="bg-indigo-500 p-2 rounded-lg">
                    <BotIcon className="w-6 h-6 text-white" />
                </div>
                <h1 className="text-xl font-bold text-slate-100">AI Tech Interviewer</h1>
            </div>
            <div className="flex items-center gap-4">
                {showRestart && (
                    <button
                        onClick={onRestart}
                        className="px-4 py-2 text-sm bg-slate-700 hover:bg-slate-600 text-slate-200 font-semibold rounded-lg shadow-sm transition-colors"
                    >
                        Back to History
                    </button>
                )}
                 {isAuthenticated && (
                    <button
                        onClick={onSignOut}
                        className="px-4 py-2 text-sm bg-red-600 hover:bg-red-500 text-white font-semibold rounded-lg shadow-sm transition-colors"
                    >
                        Sign Out
                    </button>
                 )}
            </div>
        </header>
    );
};
