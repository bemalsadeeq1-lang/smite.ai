import { useState } from 'react';
import { FolderDown, Plus, Trash2, X } from 'lucide-react';
import {
  MODEL_OPTIONS,
  type AssistantConfig,
  type GeminiModelId,
  type ThinkingLevel,
} from '../types/ai';

interface SidebarProps {
  assistants: AssistantConfig[];
  activeAssistant: AssistantConfig;
  isOpen: boolean;
  onCloseMobile: () => void;
  onSelectAssistant: (id: string) => void;
  onCreateAssistant: () => void;
  onDeleteAssistant: (id: string) => void;
  onUpdateAssistant: (patch: Partial<AssistantConfig>) => void;
}

const THINKING_LEVELS: Array<{ id: ThinkingLevel; label: string }> = [
  { id: 'low', label: 'Low' },
  { id: 'medium', label: 'Medium' },
  { id: 'high', label: 'High' },
];

export function Sidebar({
  assistants,
  activeAssistant,
  isOpen,
  onCloseMobile,
  onSelectAssistant,
  onCreateAssistant,
  onDeleteAssistant,
  onUpdateAssistant,
}: SidebarProps) {
  const [downloadingZip, setDownloadingZip] = useState(false);
  const [downloadError, setDownloadError] = useState('');

  const selectedModelMeta =
    MODEL_OPTIONS.find((m) => m.id === activeAssistant.model) || MODEL_OPTIONS[0];

  const handleDownloadProject = async () => {
    if (downloadingZip) return;
    setDownloadingZip(true);
    setDownloadError('');
    try {
      const res = await fetch('/api/project-zip');
      if (!res.ok) {
        throw new Error(`Download failed (${res.status}).`);
      }
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = 'foundry-ai.zip';
      link.click();
      URL.revokeObjectURL(url);
    } catch (err) {
      setDownloadError(err instanceof Error ? err.message : 'Unable to download ZIP.');
    } finally {
      setDownloadingZip(false);
    }
  };

  const sidebarContent = (
    <div className="flex h-full flex-col bg-white">
      <div className="flex items-center justify-between border-b border-slate-200 px-4 py-3.5">
        <span className="text-sm font-semibold text-slate-900">Your AI Assistants</span>
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={onCreateAssistant}
            className="inline-flex min-h-9 items-center gap-1.5 rounded-md border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50 hover:text-slate-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 whitespace-nowrap shrink-0"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>New AI</span>
          </button>
          <button
            type="button"
            onClick={onCloseMobile}
            aria-label="Close sidebar"
            className="inline-flex h-9 w-9 items-center justify-center rounded-md text-slate-500 hover:bg-slate-100 hover:text-slate-900 lg:hidden"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      </div>

      <div className="border-b border-slate-200 p-3">
        <ul className="space-y-1">
          {assistants.map((assistant) => {
            const isActive = assistant.id === activeAssistant.id;
            return (
              <li key={assistant.id} className="group flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => {
                    onSelectAssistant(assistant.id);
                    onCloseMobile();
                  }}
                  className={`flex min-h-10 flex-1 flex-col items-start justify-center rounded-md px-3 py-2 text-left transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 ${
                    isActive
                      ? 'bg-blue-50 text-blue-900'
                      : 'text-slate-700 hover:bg-slate-100 hover:text-slate-900'
                  }`}
                >
                  <span className="w-full truncate text-sm font-medium">{assistant.name}</span>
                  <span className="w-full truncate text-xs text-slate-500">
                    {assistant.model}
                  </span>
                </button>
                {assistants.length > 1 && (
                  <button
                    type="button"
                    onClick={() => onDeleteAssistant(assistant.id)}
                    aria-label={`Delete ${assistant.name}`}
                    className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-md text-slate-400 opacity-0 transition-opacity hover:bg-red-50 hover:text-red-600 focus-visible:opacity-100 group-hover:opacity-100"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                )}
              </li>
            );
          })}
        </ul>
      </div>

      <div className="flex-1 space-y-5 overflow-y-auto p-4">
        <div>
          <h2 className="text-sm font-semibold text-slate-900">Assistant Configuration</h2>
          <p className="mt-0.5 text-xs text-slate-500">
            Customize how this AI thinks, speaks, and answers.
          </p>
        </div>

        <div className="space-y-1.5">
          <label htmlFor="ai-name" className="block text-xs font-medium text-slate-700">
            Assistant Name
          </label>
          <input
            id="ai-name"
            type="text"
            value={activeAssistant.name}
            onChange={(e) => onUpdateAssistant({ name: e.target.value })}
            placeholder="My Custom AI"
            className="w-full rounded-md border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none"
          />
        </div>

        <div className="space-y-1.5">
          <label htmlFor="ai-role" className="block text-xs font-medium text-slate-700">
            Short Description
          </label>
          <input
            id="ai-role"
            type="text"
            value={activeAssistant.role}
            onChange={(e) => onUpdateAssistant({ role: e.target.value })}
            placeholder="What this AI specializes in"
            className="w-full rounded-md border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none"
          />
        </div>

        <div className="space-y-1.5">
          <label htmlFor="ai-model" className="block text-xs font-medium text-slate-700">
            Model
          </label>
          <select
            id="ai-model"
            value={activeAssistant.model}
            onChange={(e) => onUpdateAssistant({ model: e.target.value as GeminiModelId })}
            className="w-full rounded-md border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
          >
            {MODEL_OPTIONS.map((option) => (
              <option key={option.id} value={option.id}>
                {option.label}
              </option>
            ))}
          </select>
          <p className="text-xs text-slate-500">{selectedModelMeta.summary}</p>
        </div>

        {selectedModelMeta.supportsThinkingLevel && (
          <div className="space-y-1.5">
            <span className="block text-xs font-medium text-slate-700">Reasoning Depth</span>
            <div className="grid grid-cols-3 gap-1 rounded-lg bg-slate-100 p-1">
              {THINKING_LEVELS.map((level) => {
                const active = activeAssistant.thinkingLevel === level.id;
                return (
                  <button
                    key={level.id}
                    type="button"
                    onClick={() => onUpdateAssistant({ thinkingLevel: level.id })}
                    className={`rounded-md px-2 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                      active
                        ? 'bg-white text-slate-900 shadow-sm'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {level.label}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        <div className="space-y-1.5">
          <label htmlFor="ai-instructions" className="block text-xs font-medium text-slate-700">
            System Instructions
          </label>
          <textarea
            id="ai-instructions"
            rows={7}
            value={activeAssistant.systemInstruction}
            onChange={(e) => onUpdateAssistant({ systemInstruction: e.target.value })}
            placeholder="Define your AI's rules, tone, expertise, and output format..."
            className="w-full resize-y rounded-md border border-slate-200 bg-white px-3 py-2 text-sm leading-relaxed text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none"
          />
          <p className="text-xs text-slate-500">
            Changes apply immediately to your next message.
          </p>
        </div>
      </div>

      <div className="border-t border-slate-200 p-4">
        <button
          type="button"
          onClick={handleDownloadProject}
          disabled={downloadingZip}
          className="inline-flex min-h-10 w-full items-center justify-center gap-2 rounded-md border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50 hover:text-slate-900 disabled:cursor-not-allowed disabled:opacity-50 whitespace-nowrap"
        >
          <FolderDown className="h-4 w-4 shrink-0" />
          <span>{downloadingZip ? 'Preparing ZIP...' : 'Download Project (.zip)'}</span>
        </button>
        {downloadError ? (
          <p className="mt-2 text-xs text-red-600">{downloadError}</p>
        ) : (
          <p className="mt-2 text-xs text-slate-500">
            Includes source code and a Windows launcher.
          </p>
        )}
      </div>
    </div>
  );

  return (
    <>
      <aside className="hidden w-80 shrink-0 border-r border-slate-200 lg:block">
        {sidebarContent}
      </aside>

      {isOpen && (
        <div className="fixed inset-0 z-40 flex lg:hidden">
          <div
            className="fixed inset-0 bg-slate-900/30"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <aside className="relative z-50 h-full w-80 max-w-[85vw] border-r border-slate-200 bg-white">
            {sidebarContent}
          </aside>
        </div>
      )}
    </>
  );
}
