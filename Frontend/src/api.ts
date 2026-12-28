import axios from "axios";

export interface Message {
    role: "user" | "assistant";
    content: string;
}

export interface Conversation {
    conversationId: string;
    title: string;
}

interface ChatAnswer {
    conversationId: string;
    answer: string;
}

const http = axios.create({ baseURL: "/api" });

/** Sends a message to the chat. Without a conversation id, a new conversation is started. */
export async function sendMessage(conversationId: string | null, content: string): Promise<ChatAnswer> {
    const url = conversationId ? `/conversations/${conversationId}/messages` : "/conversations";
    return (await http.post<ChatAnswer>(url, { content })).data;
}

export async function getConversations(): Promise<Conversation[]> {
    return (await http.get<Conversation[]>("/conversations")).data;
}

export async function getMessages(conversationId: string): Promise<Message[]> {
    return (await http.get<Message[]>(`/conversations/${conversationId}/messages`)).data;
}

export function getErrorMessage(error: unknown): string {
    if (axios.isAxiosError(error)) {
        return error.response?.data?.detail ?? "The server is not available. Please try again later";
    }
    return "Something went wrong. Please try again";
}
