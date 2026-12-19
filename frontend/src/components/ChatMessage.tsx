import { Check, Copy } from "lucide-react";
import { motion } from "motion/react";
import { useState } from "react";

import type { ChatTurn } from "../types/api";
import { CitationCard } from "./CitationCard";

interface ChatMessageProps {
  turn: ChatTurn;
}

export function ChatMessage({ turn }: ChatMessageProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    await navigator.clipboard.writeText(turn.answer);
    setCopied(true);
    setTimeout(() => setCopied(false), 1600);
  };

  const timeLabel = new Date(turn.created_at).toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
  });

  return (
    <motion.article
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.2 }}
      className="space-y-3"
    >
      {/* Question block */}
      <div className="flex items-start gap-3">
        <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded border border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-[11px] font-medium text-[var(--text-secondary)] font-mono-tech">
          Q
        </span>
        <p className="text-sm font-medium leading-relaxed text-[var(--text-primary)]">
          {turn.query}
        </p>
      </div>

      {/* Answer block */}
      <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-panel)] p-4 sm:p-5">
        <div className="mb-3 flex items-center justify-between">
          <span className="text-[11px] font-medium uppercase tracking-wider text-[var(--text-muted)] font-mono-tech">
            Answer · {timeLabel}
          </span>

          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex cursor-pointer items-center gap-1 rounded border border-[var(--border-subtle)] px-2 py-1 text-[11px] text-[var(--text-secondary)] transition-colors hover:border-[var(--border-strong)] hover:text-[var(--text-primary)] font-mono-tech"
          >
            {copied ? (
              <>
                <Check className="h-3 w-3" strokeWidth={1.75} />
                Copied
              </>
            ) : (
              <>
                <Copy className="h-3 w-3" strokeWidth={1.75} />
                Copy
              </>
            )}
          </button>
        </div>

        <p className="whitespace-pre-wrap text-[14.5px] leading-[1.7] text-[var(--text-primary)]">
          {turn.answer}
        </p>

        <CitationCard sources={turn.sources} />
      </div>
    </motion.article>
  );
}
