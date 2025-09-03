import React, { useRef, useEffect } from 'react';
import type { Interview, Message } from '../types';
import { BotIcon, UserIcon } from './IconComponents';

interface InterviewTranscriptProps {
  interview: Interview;
  onBack: () => void;
}

const ChatMessage: React.FC<{ message: Message }> = ({ message }) => {
  const isAssistant = message.sender === 'assistant';
  return (
    <div className={`flex items-start gap-3 my-4 ${isAssistant ? '' : 'flex-row-reverse'}`}>
      <div className={`p-2 rounded-full ${isAssistant ? 'bg-indigo-500' : 'bg-slate-600'}`}>
        {isAssistant ? <BotIcon className="w-6 h-6 text-white" /> : <UserIcon className="w-6 h-6 text-white" />}
      </div>
      <div className={`p-4 rounded-xl max-w-lg ${isAssistant ? 'bg-slate-700 text-slate-200 rounded-tl-none' : 'bg-indigo-600 text-white rounded-tr-none'}`}>
          <p className="whitespace-pre-wrap">{message.text}</p>
      </div>
    </div>
  );
};


const InterviewTranscript: React.FC<InterviewTranscriptProps> = ({ interview, onBack }) => {
    const chatEndRef = useRef<HTMLDivElement>(null);
    
    useEffect(() => {
        chatEndRef.current?.scrollIntoView({ behavior: 'auto' });
    }, [interview]);

    const formatDate = (dateString: string) => {
        return new Date(dateString).toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'long',
            day: 'numeric',
            hour: 'numeric',
            minute: 'numeric'
        });
    }

    return (
        <div className="flex flex-col h-full bg-slate-800">
            <div className="p-4 border-b border-slate-700">
                <h2 className="text-lg font-bold text-slate-100">{interview.title || 'Interview Transcript'}</h2>
                <p className="text-sm text-slate-400">{formatDate(interview.created_at)}</p>
            </div>
            <div className="flex-1 p-6 overflow-y-auto">
                {interview.messages.map((msg, index) => (
                <ChatMessage key={index} message={msg} />
                ))}
                <div ref={chatEndRef} />
            </div>
            <div className="p-4 border-t border-slate-700 bg-slate-900/50">
                 <button
                    onClick={onBack}
                    className="w-full px-5 py-2.5 bg-slate-600 text-white font-semibold rounded-lg shadow-md hover:bg-slate-500 transition-colors"
                >
                    Back to History
                </button>
            </div>
        </div>
    );
};

export default InterviewTranscript;