import Markdown from "react-markdown";
import remarkGfm from "remark-gfm";

interface MarkdownContentProps {
  content: string;
}

export function MarkdownContent({ content }: MarkdownContentProps) {
  return (
    <div className="min-w-0 text-[14.5px] leading-[1.7] text-[var(--text-primary)]/90 [&>*:first-child]:mt-0 [&>*:last-child]:mb-0 [&_ol]:my-1.5 [&_pre_code]:bg-transparent [&_pre_code]:p-0 [&_pre_code]:text-xs [&_ul]:my-1.5">
      <Markdown
        remarkPlugins={[remarkGfm]}
        components={{
          p: ({ children }) => <p className="my-2">{children}</p>,
          h1: ({ children }) => (
            <h1 className="mt-4 mb-2 text-base font-semibold tracking-tight text-[var(--text-primary)]">
              {children}
            </h1>
          ),
          h2: ({ children }) => (
            <h2 className="mt-3.5 mb-1.5 text-[15px] font-semibold tracking-tight text-[var(--text-primary)]">
              {children}
            </h2>
          ),
          h3: ({ children }) => (
            <h3 className="mt-3 mb-1 text-sm font-semibold text-[var(--text-primary)]">
              {children}
            </h3>
          ),
          h4: ({ children }) => (
            <h4 className="mt-2.5 mb-1 text-[13.5px] font-semibold text-[var(--text-primary)]">
              {children}
            </h4>
          ),
          ul: ({ children }) => (
            <ul className="my-2 list-disc space-y-1.5 pl-5 marker:text-[var(--text-muted)]">
              {children}
            </ul>
          ),
          ol: ({ children }) => (
            <ol className="my-2 list-decimal space-y-1.5 pl-5 marker:text-[var(--text-muted)]">
              {children}
            </ol>
          ),
          li: ({ children }) => <li className="pl-0.5">{children}</li>,
          strong: ({ children }) => (
            <strong className="font-bold text-[var(--text-primary)]">
              {children}
            </strong>
          ),
          em: ({ children }) => <em className="italic">{children}</em>,
          blockquote: ({ children }) => (
            <blockquote className="my-2.5 border-l-2 border-[var(--border-strong)] pl-3 text-[var(--text-secondary)]">
              {children}
            </blockquote>
          ),
          code: ({ children }) => (
            <code className="rounded bg-[var(--bg-elevated)] px-1.5 py-0.5 text-[12.5px] font-mono-tech text-[var(--text-primary)]">
              {children}
            </code>
          ),
          pre: ({ children }) => (
            <pre className="my-2.5 overflow-x-auto rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3 text-xs leading-relaxed">
              {children}
            </pre>
          ),
          table: ({ children }) => (
            <div className="my-2.5 overflow-x-auto">
              <table className="w-full border-collapse text-xs">
                {children}
              </table>
            </div>
          ),
          th: ({ children }) => (
            <th className="border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-2.5 py-1.5 text-left font-semibold">
              {children}
            </th>
          ),
          td: ({ children }) => (
            <td className="border border-[var(--border-subtle)] px-2.5 py-1.5">
              {children}
            </td>
          ),
          a: ({ href, children }) => (
            <a
              href={href}
              target="_blank"
              rel="noreferrer"
              className="underline decoration-[var(--border-strong)] underline-offset-2 hover:text-[var(--text-secondary)]"
            >
              {children}
            </a>
          ),
          hr: () => <hr className="my-3 border-[var(--border-subtle)]" />,
        }}
      >
        {content}
      </Markdown>
    </div>
  );
}
