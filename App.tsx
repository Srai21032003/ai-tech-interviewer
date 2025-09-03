import React, { useState, useCallback, useEffect } from 'react';
import type { AppView, Message, Session, Interview } from './types';
import type { Chat } from '@google/genai';
import { JobUpload } from './components/JobUpload';
import { InterviewScreen } from './components/InterviewScreen';
import { startInterviewSession, continueInterview, generateInterviewTitle } from './services/geminiService';
import * as supabaseService from './services/supabaseService';
import { Header } from './components/Header';
import { LoadingSpinner } from './components/LoadingSpinner';
import AuthScreen from './components/AuthScreen';
import InterviewHistory from './components/InterviewHistory';
import InterviewTranscript from './components/InterviewTranscript';
import { supabase } from './supabaseClient';

const App: React.FC = () => {
  const [session, setSession] = useState<Session | null>(null);
  const [authLoading, setAuthLoading] = useState(true);

  // App state for authenticated users
  const [appView, setAppView] = useState<AppView>('HISTORY');
  const [messages, setMessages] = useState<Message[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [chatSession, setChatSession] = useState<Chat | null>(null);
  const [interviews, setInterviews] = useState<Interview[]>([]);
  const [currentInterviewId, setCurrentInterviewId] = useState<string | null>(null);
  const [selectedInterview, setSelectedInterview] = useState<Interview | null>(null);
  const [historyLoading, setHistoryLoading] = useState(true);

  useEffect(() => {
    if (supabase) {
      supabase.auth.getSession().then(({ data: { session } }) => {
        setSession(session);
        setAuthLoading(false);
      });

      const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
        setSession(session);
        if (!session) {
          // Reset state on logout
          setAppView('HISTORY');
          setInterviews([]);
          setMessages([]);
          setChatSession(null);
          setCurrentInterviewId(null);
        }
      });

      return () => subscription.unsubscribe();
    } else {
      // Running in local mode without auth
      setAuthLoading(false);
      setHistoryLoading(false);
    }
  }, []);

  useEffect(() => {
    if (session) {
      setHistoryLoading(true);
      supabaseService.getInterviewHistory()
        .then(data => {
          setInterviews(data || []);
          setHistoryLoading(false);
        })
        .catch(err => {
          console.error(err);
          setError("Failed to load interview history.");
          setAppView('ERROR');
          setHistoryLoading(false);
        });
    }
  }, [session]);

  const handleStartInterview = useCallback(async (jobDescription: string) => {
    setAppView('PROCESSING');
    setError(null);
    setMessages([]);
    try {
      const title = await generateInterviewTitle(jobDescription);
      const { chat, initialMessage } = await startInterviewSession(jobDescription);
      const initialMessages: Message[] = [{ sender: 'assistant', text: initialMessage }];

      if (supabase && session) {
        const newInterview = await supabaseService.createInterview(session.user.id, jobDescription, title);
        setCurrentInterviewId(newInterview.id);
        await supabaseService.updateInterviewMessages(newInterview.id, initialMessages);
        setInterviews(prev => [{...newInterview, messages: initialMessages }, ...prev]);
      } else {
        // Local mode
        const interviewId = Date.now().toString();
        const newInterview: Interview = {
          id: interviewId,
          user_id: 'guest',
          job_description: jobDescription,
          messages: initialMessages,
          created_at: new Date().toISOString(),
          title: title,
        };
        setCurrentInterviewId(interviewId);
        setInterviews(prev => [newInterview, ...prev]);
      }
      
      setChatSession(chat);
      setMessages(initialMessages);
      setAppView('INTERVIEWING');

    } catch (err) {
      console.error(err);
      setError('Failed to start the interview session. Please try again.');
      setAppView('ERROR');
    }
  }, [session]);

  const handleSendMessage = useCallback(async (userMessage: string) => {
    if (!chatSession) {
      setError('Chat session not initialized.');
      setAppView('ERROR');
      return;
    }

    const userMessageObj: Message = { sender: 'user', text: userMessage };
    const loadingMessageId = Date.now().toString();
    const loadingMessageObj: Message = { sender: 'assistant', text: '...', id: loadingMessageId };

    const messagesWithUser = [...messages, userMessageObj];
    setMessages([...messagesWithUser, loadingMessageObj]);

    try {
      const assistantResponse = await continueInterview(chatSession, userMessage);
      const newAssistantMsg: Message = { sender: 'assistant', text: assistantResponse };
      
      const finalMessages = [...messagesWithUser, newAssistantMsg];
      setMessages(finalMessages);

      if (supabase && currentInterviewId) {
        await supabaseService.updateInterviewMessages(currentInterviewId, finalMessages);
      } else if (currentInterviewId) {
        // Update local state
        setInterviews(prev => prev.map(interview => 
            interview.id === currentInterviewId 
                ? { ...interview, messages: finalMessages }
                : interview
        ));
      }
      
    } catch (err) {
      console.error(err);
      const errorMessage = 'Sorry, I encountered an error. Please try again.';
      setMessages(prev => prev.map(msg => 
        msg.id === loadingMessageId ? { sender: 'assistant', text: errorMessage } : msg
      ));
    }
  }, [chatSession, messages, currentInterviewId]);

  const handleSignOut = async () => {
    if (supabase) {
      await supabaseService.signOut();
    }
  };

  const handleViewHistory = () => {
    setAppView('HISTORY');
    setMessages([]);
    setError(null);
    setChatSession(null);
    setCurrentInterviewId(null);
    setSelectedInterview(null);
  };
  
  const handleStartNew = () => setAppView('UPLOADING');
  
  const handleViewTranscript = (interview: Interview) => {
    setSelectedInterview(interview);
    setAppView('TRANSCRIPT');
  };

  const renderContent = () => {
    switch (appView) {
      case 'HISTORY':
        return <InterviewHistory interviews={interviews} isLoading={historyLoading} onStartNew={handleStartNew} onViewInterview={handleViewTranscript} isLocalMode={!supabase} />;
      case 'TRANSCRIPT':
        return selectedInterview && <InterviewTranscript interview={selectedInterview} onBack={handleViewHistory} />;
      case 'UPLOADING':
        return <JobUpload onStart={handleStartInterview} onBack={handleViewHistory} />;
      case 'PROCESSING':
        return (
          <div className="flex flex-col items-center justify-center text-center p-8 h-full">
            <LoadingSpinner />
            <h2 className="text-xl font-semibold mt-4 text-slate-300">Preparing your interview...</h2>
            <p className="text-slate-400 mt-2">The AI is analyzing the job description to tailor your questions.</p>
          </div>
        );
      case 'INTERVIEWING':
        return <InterviewScreen messages={messages} onSendMessage={handleSendMessage} onEndInterview={handleViewHistory} />;
      case 'ERROR':
         return (
          <div className="flex flex-col items-center justify-center text-center p-8 h-full bg-red-900/20 rounded-lg">
            <h2 className="text-2xl font-bold text-red-400 mb-4">An Error Occurred</h2>
            <p className="text-red-300 mb-6">{error}</p>
            <button
              onClick={handleViewHistory}
              className="px-6 py-2 bg-slate-600 hover:bg-slate-500 text-white font-semibold rounded-lg shadow-md transition-colors"
            >
              Back to History
            </button>
          </div>
        );
      default:
        return null;
    }
  };
  
  if (authLoading) {
     return (
        <div className="min-h-screen flex items-center justify-center">
            <LoadingSpinner />
        </div>
    );
  }

  // If supabase is configured, but there's no session, show AuthScreen.
  if (supabase && !session) {
    return <AuthScreen />;
  }

  // Otherwise, user is either logged in or in local mode. Show the main app.
  return (
    <div className="min-h-screen bg-slate-900 flex flex-col items-center justify-center p-4">
      <div className="w-full max-w-3xl h-[90vh] max-h-[800px] bg-slate-800 rounded-2xl shadow-2xl shadow-black/30 flex flex-col overflow-hidden border border-slate-700">
        <Header 
          onRestart={handleViewHistory} 
          showRestart={appView === 'INTERVIEWING' || appView === 'TRANSCRIPT'} 
          isAuthenticated={!!session} 
          onSignOut={handleSignOut} 
        />
        <main className="flex-1 overflow-y-auto">
          {renderContent()}
        </main>
      </div>
    </div>
  );
};

export default App;
