import { Session } from '@supabase/supabase-js';

// The main view of the application for a logged-in user
export type AppView = 'HISTORY' | 'TRANSCRIPT' | 'UPLOADING' | 'PROCESSING' | 'INTERVIEWING' | 'ERROR';

export interface Message {
  id?: string;
  sender: 'user' | 'assistant';
  text: string;
}

export interface Interview {
  id: string;
  user_id: string;
  job_description: string;
  messages: Message[];
  created_at: string;
  title: string | null;
}

export type { Session };
