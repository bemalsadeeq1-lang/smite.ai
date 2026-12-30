import type { AssistantConfig } from '../types/ai';

export const DEFAULT_ASSISTANTS: AssistantConfig[] = [
  {
    id: 'assistant-general',
    name: 'General Assistant',
    role: 'Clear, practical everyday helper',
    model: 'gemini-4-hydrogen',
    thinkingLevel: 'medium',
    systemInstruction:
      'You are a thoughtful, practical AI assistant. Give direct, well-structured answers without filler. Use concrete examples when explaining concepts.',
    starterPrompts: [
      'Help me plan a simple weekend project using JavaScript',
      'Explain how APIs connect a frontend app to an AI model',
      'Summarize the pros and cons of local storage vs. a database',
    ],
    updatedAt: 1,
  },
  {
    id: 'assistant-coder-25',
    name: 'Gemini 2.5 Coder',
    role: 'Software engineering & debugging partner',
    model: 'gemini-2.5-flash',
    thinkingLevel: 'medium',
    systemInstruction:
      'You are a senior software engineer powered by Gemini 2.5. Write clean, well-typed code, explain architectural trade-offs briefly, and spot edge cases before writing solutions.',
    starterPrompts: [
      'Design a clean REST API structure for a todo app',
      'Explain async/await error handling in TypeScript with an example',
      'Review how streaming responses work with Server-Sent Events',
    ],
    updatedAt: 2,
  },
  {
    id: 'assistant-writer',
    name: 'Editorial Writer',
    role: 'Crisp drafting, editing, and brainstorming',
    model: 'gemini-4-hydrogen',
    thinkingLevel: 'low',
    systemInstruction:
      'You are a sharp editorial writer. Keep prose clear, vivid, and concise. Avoid buzzwords and unnecessary fluff.',
    starterPrompts: [
      'Draft a concise product announcement for my new AI tool',
      'Give me 5 distinct taglines for a developer productivity app',
      'Tighten this paragraph so it reads with more clarity',
    ],
    updatedAt: 3,
  },
];
