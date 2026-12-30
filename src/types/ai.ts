export type GeminiModelId =
  | 'gemini-4-hydrogen'
  | 'gemini-2.5-flash'
  | 'gemini-2.5-pro'
  | 'gemini-3.5-flash-lite';

export type ThinkingLevel = 'low' | 'medium' | 'high';

export interface AssistantConfig {
  id: string;
  name: string;
  role: string;
  model: GeminiModelId;
  thinkingLevel: ThinkingLevel;
  systemInstruction: string;
  starterPrompts: string[];
  updatedAt: number;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  createdAt: number;
  model?: GeminiModelId;
  error?: boolean;
}

export interface ModelOption {
  id: GeminiModelId;
  label: string;
  summary: string;
  supportsThinkingLevel: boolean;
}

export const MODEL_OPTIONS: ModelOption[] = [
  {
    id: 'gemini-4-hydrogen',
    label: 'Gemini 4 Hydrogen',
    summary: 'Fast, balanced reasoning and everyday tasks',
    supportsThinkingLevel: true,
  },
  {
    id: 'gemini-2.5-flash',
    label: 'Gemini 2.5 Flash',
    summary: 'Classic 2.5 model for low-latency text and code',
    supportsThinkingLevel: false,
  },
  {
    id: 'gemini-2.5-pro',
    label: 'Gemini 2.5 Pro',
    summary: 'Classic 2.5 model for deeper analysis',
    supportsThinkingLevel: false,
  },
  {
    id: 'gemini-3.5-flash-lite',
    label: 'Gemini 3.5 Flash Lite',
    summary: 'Lightweight high-throughput responses',
    supportsThinkingLevel: true,
  },
];
