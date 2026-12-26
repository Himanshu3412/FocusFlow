import React from 'react';

interface MarkdownTextProps {
  text: string;
}

const renderInline = (text: string): React.ReactNode[] =>
  text.split(/(\*\*[^*]+\*\*|`[^`]+`)/g).map((part, index) => {
    if (part.startsWith('**') && part.endsWith('**')) {
      return <strong key={`${part}-${index}`}>{part.slice(2, -2)}</strong>;
    }

    if (part.startsWith('`') && part.endsWith('`')) {
      return (
        <code
          key={`${part}-${index}`}
          className="px-1 py-0.5 rounded bg-slate-100 dark:bg-slate-800 font-mono text-[0.9em]"
        >
          {part.slice(1, -1)}
        </code>
      );
    }

    return part;
  });

export const MarkdownText: React.FC<MarkdownTextProps> = ({ text }) => (
  <div className="space-y-2">
    {text.split('\n').map((line, index) => {
      const trimmed = line.trim();

      if (!trimmed) return <div key={`blank-${index}`} className="h-1" />;

      if (trimmed.startsWith('### ')) {
        return (
          <h3 key={`heading-${index}`} className="font-bold text-base">
            {renderInline(trimmed.slice(4))}
          </h3>
        );
      }

      if (trimmed.startsWith('- ') || trimmed.startsWith('* ')) {
        return (
          <div key={`bullet-${index}`} className="flex gap-2">
            <span className="text-indigo-500">•</span>
            <span>{renderInline(trimmed.slice(2))}</span>
          </div>
        );
      }

      const numbered = trimmed.match(/^(\d+)\.\s+(.*)$/);
      if (numbered) {
        return (
          <div key={`number-${index}`} className="flex gap-2">
            <span className="font-bold text-indigo-500">{numbered[1]}.</span>
            <span>{renderInline(numbered[2])}</span>
          </div>
        );
      }

      return <p key={`paragraph-${index}`}>{renderInline(trimmed)}</p>;
    })}
  </div>
);
