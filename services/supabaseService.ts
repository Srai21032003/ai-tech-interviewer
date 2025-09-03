import { supabase } from '../supabaseClient';
import type { Message, Interview } from '../types';

// Guard function to ensure Supabase client is initialized
const checkSupabase = () => {
    if (!supabase) {
        // This error should ideally not be reached if the App component's guard is working,
        // but it's a crucial failsafe.
        throw new Error("Supabase client is not initialized. Please check your environment variable configuration.");
    }
}

// --- Auth Functions ---

export const signUp = (email, password) => {
    checkSupabase();
    return supabase.auth.signUp({ email, password });
};

export const signIn = (email, password) => {
    checkSupabase();
    return supabase.auth.signInWithPassword({ email, password });
};

export const signOut = () => {
    checkSupabase();
    return supabase.auth.signOut();
};

// --- Interview DB Functions ---

export const getInterviewHistory = async (): Promise<Interview[]> => {
    checkSupabase();
    const { data, error } = await supabase
        .from('interviews')
        .select('*')
        .order('created_at', { ascending: false });

    if (error) throw error;
    return data as Interview[];
};

export const createInterview = async (userId: string, jobDescription: string, title: string): Promise<Interview> => {
    checkSupabase();
    const { data, error } = await supabase
        .from('interviews')
        .insert([{ user_id: userId, job_description: jobDescription, title: title, messages: [] }])
        .select()
        .single();
    
    if (error) throw error;
    return data as Interview;
};

export const updateInterviewMessages = async (interviewId: string, messages: Message[]): Promise<Interview> => {
    checkSupabase();
     const { data, error } = await supabase
        .from('interviews')
        .update({ messages: messages })
        .eq('id', interviewId)
        .select()
        .single();
    
    if (error) throw error;
    return data as Interview;
}
