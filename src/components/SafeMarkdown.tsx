import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { detectTextDirection } from '../lib/direction';

interface SafeMarkdownProps {
  content: string;
  className?: string;
}

/**
 * Safely renders markdown responses from the n8n backend.
 * Raw HTML is NOT parsed or executed (rehype-raw is intentionally omitted).
 */
export function SafeMarkdown({ content, className = '' }: SafeMarkdownProps) {
  const direction = detectTextDirection(content);
  const isRtl = direction === 'rtl';

  return (
    <div
      dir={direction}
      className={`text-[15px] leading-relaxed break-words ${isRtl ? 'rtl-urdu text-[16px]' : 'text-left'} ${className}`}
    >
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        components={{
          p: ({ children }) => <p className="mb-2.5 last:mb-0">{children}</p>,
          strong: ({ children }) => <strong className="font-semibold text-[#F8FAFC]">{children}</strong>,
          em: ({ children }) => <em className="italic text-[#E5C76B]/95">{children}</em>,
          h1: ({ children }) => (
            <h1 className="font-display text-lg font-semibold text-[#F8FAFC] mt-3 mb-1.5 first:mt-0">{children}</h1>
          ),
          h2: ({ children }) => (
            <h2 className="font-display text-base font-semibold text-[#F8FAFC] mt-3 mb-1.5 first:mt-0">{children}</h2>
          ),
          h3: ({ children }) => (
            <h3 className="text-[15px] font-semibold text-[#E5C76B] mt-2.5 mb-1 first:mt-0">{children}</h3>
          ),
          ul: ({ children }) => (
            <ul className={`list-disc ${isRtl ? 'pr-5' : 'pl-5'} space-y-1 mb-2.5 last:mb-0 marker:text-[#D4AF37]`}>
              {children}
            </ul>
          ),
          ol: ({ children }) => (
            <ol
              className={`list-decimal ${isRtl ? 'pr-5' : 'pl-5'} space-y-1 mb-2.5 last:mb-0 marker:text-[#D4AF37] tabular-nums`}
            >
              {children}
            </ol>
          ),
          li: ({ children }) => <li className="leading-relaxed">{children}</li>,
          a: ({ href, children }) => {
            const safeHref =
              href && /^(https?:\/\/|mailto:|tel:)/i.test(href.trim()) ? href.trim() : undefined;
            if (!safeHref) {
              return <span className="text-[#E5C76B]">{children}</span>;
            }
            return (
              <a
                href={safeHref}
                target="_blank"
                rel="noopener noreferrer"
                className="text-[#E5C76B] underline underline-offset-2 hover:text-[#F8FAFC] transition-colors"
              >
                {children}
              </a>
            );
          },
          blockquote: ({ children }) => (
            <blockquote className="my-2.5 px-3.5 py-2 bg-[#0B1120]/60 border border-[#D4AF37]/20 rounded-md text-[#CBD5E1]">
              {children}
            </blockquote>
          ),
          hr: () => <hr className="my-3 border-[#F8FAFC]/10" />,
          code: ({ children, className: codeClass }) => {
            const isBlock = Boolean(codeClass?.includes('language-'));
            if (isBlock) {
              return (
                <code className="block font-mono-tech text-[13px] bg-[#0B1120] border border-[#F8FAFC]/10 rounded-md p-3 overflow-x-auto my-2 text-[#E2E8F0]">
                  {children}
                </code>
              );
            }
            return (
              <code className="font-mono-tech text-[13px] bg-[#0B1120]/80 border border-[#F8FAFC]/10 rounded px-1.5 py-0.5 text-[#E5C76B]">
                {children}
              </code>
            );
          },
          table: ({ children }) => (
            <div className="my-3 overflow-x-auto rounded-md border border-[#F8FAFC]/10">
              <table className="w-full text-sm border-collapse text-left tabular-nums">{children}</table>
            </div>
          ),
          thead: ({ children }) => <thead className="bg-[#0B1120]/80 text-[#E5C76B]">{children}</thead>,
          th: ({ children }) => (
            <th className="px-3 py-2 font-medium border-b border-[#F8FAFC]/10 whitespace-nowrap">{children}</th>
          ),
          td: ({ children }) => (
            <td className="px-3 py-2 border-b border-[#F8FAFC]/5 text-[#E2E8F0]">{children}</td>
          ),
        }}
      >
        {content}
      </ReactMarkdown>
    </div>
  );
}
