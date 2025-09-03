
import React, { useState, useEffect, useRef } from 'react';
import type { Message } from '../types';
import { useSpeechRecognition } from '../hooks/useSpeechRecognition';
import { useTextToSpeech } from '../hooks/useTextToSpeech';
import { BotIcon, UserIcon, MicIcon, StopIcon, SendIcon, VolumeUpIcon, VolumeOffIcon } from './IconComponents';
import { LoadingSpinner } from './LoadingSpinner';

interface InterviewScreenProps {
  messages: Message[];
  onSendMessage: (message: string) => void;
  onEndInterview: () => void;
}

const ChatMessage: React.FC<{ message: Message }> = ({ message }) => {
  const isAssistant = message.sender === 'assistant';
  return (
    <div className={`flex items-start gap-3 my-4 ${isAssistant ? '' : 'flex-row-reverse'}`}>
      <div className={`p-2 rounded-full ${isAssistant ? 'bg-indigo-500' : 'bg-slate-600'}`}>
        {isAssistant ? <BotIcon className="w-6 h-6 text-white" /> : <UserIcon className="w-6 h-6 text-white" />}
      </div>
      <div className={`p-4 rounded-xl max-w-lg ${isAssistant ? 'bg-slate-700 text-slate-200 rounded-tl-none' : 'bg-indigo-600 text-white rounded-tr-none'}`}>
        {message.text === '...' ? (
             <div className="flex items-center justify-center p-2">
                <div className="w-2 h-2 bg-slate-400 rounded-full animate-bounce [animation-delay:-0.3s]"></div>
                <div className="w-2 h-2 bg-slate-400 rounded-full animate-bounce [animation-delay:-0.15s] mx-1"></div>
                <div className="w-2 h-2 bg-slate-400 rounded-full animate-bounce"></div>
            </div>
        ) : (
            <p className="whitespace-pre-wrap">{message.text}</p>
        )}
      </div>
    </div>
  );
};

export const InterviewScreen: React.FC<InterviewScreenProps> = ({ messages, onSendMessage, onEndInterview }) => {
  const [inputText, setInputText] = useState('');
  const { isListening, transcript, startListening, stopListening, error: speechError, hasRecognitionSupport } = useSpeechRecognition();
  const { speak, isSpeaking, cancel, isMuted, toggleMute } = useTextToSpeech();
  const chatEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setInputText(transcript);
  }, [transcript]);
  
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    const lastMessage = messages[messages.length - 1];
    if (lastMessage && lastMessage.sender === 'assistant' && lastMessage.text !== '...') {
      speak(lastMessage.text);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [messages]);


  const handleSubmit = () => {
    if (inputText.trim()) {
      onSendMessage(inputText);
      setInputText('');
      if(isSpeaking) cancel();
    }
  };
  
  const handleMicClick = () => {
      if (isListening) {
          stopListening();
      } else {
          setInputText('');
          startListening();
          if(isSpeaking) cancel();
      }
  };

  return (
    <div className="flex flex-col h-full bg-slate-800">
      <div className="flex-1 p-6 overflow-y-auto">
        {messages.map((msg, index) => (
          <ChatMessage key={index} message={msg} />
        ))}
        <div ref={chatEndRef} />
      </div>

      <div className="p-4 border-t border-slate-700 bg-slate-900/50">
        <div className="flex items-center bg-slate-700 rounded-xl p-2">
          <textarea
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            placeholder={isListening ? "Listening..." : "Type your response or use the microphone..."}
            rows={2}
            className="flex-1 bg-transparent p-2 text-slate-200 placeholder-slate-400 focus:outline-none resize-none"
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                handleSubmit();
              }
            }}
          />
          {hasRecognitionSupport && (
            <button
              onClick={handleMicClick}
              className={`p-3 rounded-full transition-colors ${isListening ? 'bg-red-500 text-white animate-pulse' : 'bg-slate-600 hover:bg-slate-500 text-slate-200'}`}
            >
              {isListening ? <StopIcon className="w-6 h-6" /> : <MicIcon className="w-6 h-6" />}
            </button>
          )}
          <button
            onClick={handleSubmit}
            disabled={!inputText.trim()}
            className="p-3 ml-2 rounded-full bg-indigo-600 hover:bg-indigo-500 disabled:bg-slate-600 disabled:cursor-not-allowed text-white transition-colors"
          >
            <SendIcon className="w-6 h-6" />
          </button>
          <button
            onClick={toggleMute}
            className="p-3 ml-2 rounded-full bg-slate-600 hover:bg-slate-500 text-slate-200 transition-colors"
            title={isMuted ? 'Unmute' : 'Mute'}
          >
            {isMuted ? <VolumeOffIcon className="w-6 h-6" /> : <VolumeUpIcon className="w-6 h-6" />}
          </button>
        </div>
        {speechError && <p className="text-red-400 text-xs mt-2 text-center">{speechError}</p>}
      </div>
    </div>
  );
};
