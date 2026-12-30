import { useState } from 'react';
import { Check, Copy } from 'lucide-react';

interface MarkdownContentProps {
  content: string;
}

interface TextSegment {
  type: 'text' | 'code';
  value: string;
  language?: string;
}

function splitCodeBlocks(raw: string): TextSegment[] {
  const segments: TextSegment[] = [];
  const regex = /```([a-zA-Z0-9_-]*)\n?([\s\S]*?)```/g;
  let lastIndex = 0;
  let match: RegExpExecArray | null;

  while ((match = regex.exec(raw)) !== null) {
    if (match.index > lastIndex) {
      segments.push({
        type: 'text',
        value: raw.slice(lastIndex, match.index),
      });
    }
    segments.push({
      type: 'code',
      language: match[1] || 'text',
      value: match[2].replace(/\n$/, ''),
    });
    lastIndex = regex.lastIndex;
  }

  if (lastIndex < raw.length) {
    segments.push({
      type: 'text',
      value: raw.slice(lastIndex),
    });
  }

  return segments;
}

function renderInlineFormatting(text: string, keyPrefix: string) {
  const parts: Array<string | { kind: 'code' | 'bold' | 'italic'; value: string }> = [];
  const inlineRegex = /(`[^`]+`|\*\*[^*]+\*\*|\*[^*]+\*)/g;
  let lastIdx = 0;
  let match: RegExpExecArray | null;

  while ((match = inlineRegex.exec(text)) !== null) {
    if (match.index > lastIdx) {
      parts.push(text.slice(lastIdx, match.index));
    }
    const token = match[0];
    if (token.startsWith('`') && token.endsWith('`')) {
      parts.push({ kind: 'code', value: token.slice(1, -1) });
    } else if (token.startsWith('**') && token.endsWith('**')) {
      parts.push({ kind: 'bold', value: token.slice(2, -2) });
    } else if (token.startsWith('*') && token.endsWith('*')) {
      parts.push({ kind: 'italic', value: token.slice(1, -1) });
    }
    lastIdx = inlineRegex.lastIndex;
  }

  if (lastIdx < text.length) {
    parts.push(text.slice(lastIdx));
  }

  return parts.map((part, idx) => {
    if (typeof part === 'string') {
      return <span key={`${keyPrefix}-${idx}`}>{part}</span>;
    }
    if (part.kind === 'code') {
      return (
        <code
          key={`${keyPrefix}-${idx}`}
          className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-[13px] text-slate-800"
        >
          {part.value}
        </code>
      );
    }
    if (part.kind === 'bold') {
      return (
        <strong key={`${keyPrefix}-${idx}`} className="font-semibold text-slate-900">
          {part.value}
        </strong>
      );
    }
    return (
      <em key={`${keyPrefix}-${idx}`} className="italic">
        {part.value}
      </em>
    );
  });
}

function CodeBlock({ language, code }: { language: string; code: string }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard write unavailable
    }
  };

  return (
    <div className="my-3 overflow-hidden rounded-lg border border-slate-200 bg-slate-950 text-slate-100">
      <div className="flex items-center justify-between border-b border-slate-800 bg-slate-900 px-3.5 py-2">
        <span className="font-mono text-xs text-slate-400">{language}</span>
        <button
          type="button"
          onClick={handleCopy}
          className="inline-flex items-center gap-1.5 rounded px-2 py-1 text-xs font-medium text-slate-300 transition-colors hover:bg-slate-800 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-500"
        >
          {copied ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5" />}
          <span>{copied ? 'Copied' : 'Copy'}</span>
        </button>
      </div>
      <pre className="overflow-x-auto p-3.5 font-mono text-[13px] leading-relaxed">
        <code>{code}</code>
      </pre>
    </div>
  );
}

export function MarkdownContent({ content }: MarkdownContentProps) {
  const segments = splitCodeBlocks(content);

  return (
    <div className="space-y-2.5 text-[15px] leading-relaxed text-slate-800">
      {segments.map((segment, segIdx) => {
        if (segment.type === 'code') {
          return (
            <CodeBlock
              key={`seg-${segIdx}`}
              language={segment.language || 'text'}
              code={segment.value}
            />
          );
        }

        const lines = segment.value.split('\n');
        const elements: React.ReactNode[] = [];
        let listBuffer: { ordered: boolean; items: string[] } | null = null;

        const flushList = (keySuffix: string) => {
          if (!listBuffer) return;
          if (listBuffer.ordered) {
            elements.push(
              <ol key={`ol-${segIdx}-${keySuffix}`} className="ml-5 list-decimal space-y-1">
                {listBuffer.items.map((item, idx) => (
                  <li key={`li-${idx}`} className="pl-1">
                    {renderInlineFormatting(item, `ol-${segIdx}-${keySuffix}-${idx}`)}
                  </li>
                ))}
              </ol>
            );
          } else {
            elements.push(
              <ul key={`ul-${segIdx}-${keySuffix}`} className="ml-5 list-disc space-y-1">
                {listBuffer.items.map((item, idx) => (
                  <li key={`li-${idx}`} className="pl-1">
                    {renderInlineFormatting(item, `ul-${segIdx}-${keySuffix}-${idx}`)}
                  </li>
                ))}
              </ul>
            );
          }
          listBuffer = null;
        };

        lines.forEach((line, lineIdx) => {
          const trimmed = line.trim();
          const bulletMatch = /^[-*]\s+(.*)$/.exec(trimmed);
          const orderedMatch = /^\d+\.\s+(.*)$/.exec(trimmed);
          const headingMatch = /^(#{1,3})\s+(.*)$/.exec(trimmed);

          if (bulletMatch) {
            if (!listBuffer || listBuffer.ordered) {
              flushList(`pre-${lineIdx}`);
              listBuffer = { ordered: false, items: [] };
            }
            listBuffer.items.push(bulletMatch[1]);
            return;
          }

          if (orderedMatch) {
            if (!listBuffer || !listBuffer.ordered) {
              flushList(`pre-${lineIdx}`);
              listBuffer = { ordered: true, items: [] };
            }
            listBuffer.items.push(orderedMatch[1]);
            return;
          }

          flushList(`line-${lineIdx}`);

          if (!trimmed) {
            return;
          }

          if (headingMatch) {
            const level = headingMatch[1].length;
            const headingClass =
              level === 1
                ? 'pt-2 text-lg font-semibold text-slate-900'
                : level === 2
                  ? 'pt-1.5 text-base font-semibold text-slate-900'
                  : 'pt-1 text-sm font-semibold text-slate-900';
            elements.push(
              <h4 key={`h-${segIdx}-${lineIdx}`} className={headingClass}>
                {renderInlineFormatting(headingMatch[2], `h-${segIdx}-${lineIdx}`)}
              </h4>
            );
            return;
          }

          elements.push(
            <p key={`p-${segIdx}-${lineIdx}`} className="whitespace-pre-wrap">
              {renderInlineFormatting(line, `p-${segIdx}-${lineIdx}`)}
            </p>
          );
        });

        flushList('end');
        return <div key={`seg-${segIdx}`}>{elements}</div>;
      })}
    </div>
  );
}
