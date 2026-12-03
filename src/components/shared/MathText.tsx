import React from 'react';
import katex from 'katex';

interface MathTextProps {
  text: string;
  className?: string;
  block?: boolean;
}

export const MathText: React.FC<MathTextProps> = ({ text, className = '', block = false }) => {
  if (!text) return null;

  // If text contains $...$ or $$...$$, parse and render mixed text & math
  // Otherwise if text has math characters like \frac, \sqrt, \pm, treat as pure math or render directly
  const renderMathContent = () => {
    // Check for display math $$...$$ or inline math $...$
    const parts: React.ReactNode[] = [];
    const regex = /(\$\$[\s\S]*?\$\$|\$[^$\n]+?\$)/g;
    let lastIndex = 0;
    let match: RegExpExecArray | null;

    while ((match = regex.exec(text)) !== null) {
      // Text before the match
      if (match.index > lastIndex) {
        parts.push(
          <span key={`text-${lastIndex}`}>{text.substring(lastIndex, match.index)}</span>
        );
      }

      const raw = match[0];
      const isDisplay = raw.startsWith('$$');
      const math = isDisplay ? raw.slice(2, -2).trim() : raw.slice(1, -1).trim();

      try {
        const html = katex.renderToString(math, {
          displayMode: isDisplay || block,
          throwOnError: false
        });
        parts.push(
          <span
            key={`math-${match.index}`}
            className="inline-block px-1 align-baseline"
            dangerouslySetInnerHTML={{ __html: html }}
          />
        );
      } catch {
        parts.push(<span key={`err-${match.index}`}>{raw}</span>);
      }

      lastIndex = match.index + raw.length;
    }

    if (lastIndex < text.length) {
      parts.push(<span key={`text-${lastIndex}`}>{text.substring(lastIndex)}</span>);
    }

    // If no $ delimiters were found, check if it's a direct formula with LaTeX
    if (parts.length === 0) {
      if (text.includes('\\frac') || text.includes('\\sqrt') || text.includes('\\pm') || text.includes('^')) {
        try {
          const html = katex.renderToString(text, {
            displayMode: block,
            throwOnError: false
          });
          return <span dangerouslySetInnerHTML={{ __html: html }} />;
        } catch {
          return <span>{text}</span>;
        }
      }
      return <span>{text}</span>;
    }

    return parts;
  };

  return <span className={className}>{renderMathContent()}</span>;
};
