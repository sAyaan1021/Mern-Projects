import apiClient from './apiClient';

export interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
}

export interface ChatRequest {
  query: string;
  past_messages?: ChatMessage[] | null;
}

export interface ChatResponse {
  response: string;
  message?: {
    role: 'user' | 'assistant';
    content: string;
  };
}

export const chatService = {
  // Send chat message
  sendMessage: async (request: ChatRequest): Promise<ChatResponse> => {
    const response = await apiClient.post<ChatResponse>('/chat', {
      query: request.query,
      past_messages: request.past_messages || null,
    });
    return response.data;
  },
};

