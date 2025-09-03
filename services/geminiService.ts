import { GoogleGenAI, Chat } from "@google/genai";

if (!process.env.API_KEY) {
    throw new Error("API_KEY environment variable not set");
}

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const getSystemInstruction = (jobDescription: string): string => {
    return `You are a world-class, professional, and friendly technical interviewer at a top tech company.
Your goal is to conduct a realistic and helpful mock interview.
The candidate has provided the following job description for the role they are targeting:

--- JOB DESCRIPTION ---
${jobDescription}
--- END JOB DESCRIPTION ---

Follow these instructions strictly:
1.  Start the interview by introducing yourself briefly and then ask the first interview question. DO NOT ask the user if they are ready. Just start.
2.  Ask one question at a time. Wait for the user's response before asking the next one.
3.  Your questions should be relevant to the job description provided. Cover a mix of behavioral, technical, and role-fit questions.
4.  Keep your responses and questions concise and professional.
5.  Engage in a natural conversation. If the user asks a clarifying question, answer it.
6.  Do not provide feedback on the user's answers during the interview. Maintain your role as an interviewer.
7.  After about 5-7 questions, you can conclude the interview by thanking the candidate and asking if they have any questions for you.`;
};

export const generateInterviewTitle = async (jobDescription: string): Promise<string> => {
    try {
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: `Based on the following job description, create a concise and suitable title for an interview session (e.g., "Senior Frontend Engineer Interview"). The title should be no more than 5 words.\n\nJOB DESCRIPTION:\n${jobDescription}`,
            config: {
                thinkingConfig: { thinkingBudget: 0 } // Use low latency for this simple task
            }
        });
        // Remove quotes if the model adds them
        return response.text.replace(/"/g, '').trim();
    } catch (error) {
        console.error("Failed to generate interview title:", error);
        // Fallback title
        return "Tech Interview";
    }
};


export const startInterviewSession = async (jobDescription: string): Promise<{ chat: Chat, initialMessage: string }> => {
    const chat = ai.chats.create({
        model: 'gemini-2.5-pro',
        config: {
            systemInstruction: getSystemInstruction(jobDescription),
        },
    });

    const response = await chat.sendMessage({ message: "Let's begin." });
    const initialMessage = response.text;
    
    if (!initialMessage) {
        throw new Error("Failed to get initial message from AI.");
    }
    
    return { chat, initialMessage };
};

export const continueInterview = async (chat: Chat, userMessage: string): Promise<string> => {
    const response = await chat.sendMessage({ message: userMessage });
    const assistantResponse = response.text;
    
    if (!assistantResponse) {
        throw new Error("AI did not provide a response.");
    }
    
    return assistantResponse;
};