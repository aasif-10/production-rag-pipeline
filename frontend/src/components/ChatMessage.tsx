import { Check, Copy } from "lucide-react";
import { motion } from "motion/react";
import { useState } from "react";

import type { ChatTurn } from "../types/api";
import { CitationCard } from "./CitationCard";
import { MarkdownContent } from "./MarkdownContent";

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

  const copyButton = (
    <button
      type="button"
      onClick={handleCopy}
      aria-label={copied ? "Copied" : "Copy answer"}
      title={copied ? "Copied" : "Copy answer"}
      className="inline-flex h-7 w-7 shrink-0 cursor-pointer items-center justify-center rounded-md border border-[var(--border-subtle)] text-[var(--text-secondary)] transition-colors hover:border-[var(--border-strong)] hover:text-[var(--text-primary)]"
    >
      {copied ? (
        <Check className="h-3.5 w-3.5" strokeWidth={1.75} />
      ) : (
        <Copy className="h-3.5 w-3.5" strokeWidth={1.75} />
      )}
    </button>
  );

  return (
    <motion.article
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.2 }}
      className="space-y-4"
    >
      {/* Human query on the right */}
      <div className="flex justify-end">
        <div className="max-w-[80%] rounded-2xl rounded-br-sm bg-[var(--bg-invert)] px-4 py-2.5 text-sm leading-relaxed whitespace-pre-wrap text-[var(--text-invert)]">
          {turn.query}
        </div>
      </div>

      {/* AI answer on the left */}
      <div className="flex justify-start">
        <div className="max-w-[88%] min-w-0 rounded-2xl rounded-bl-sm border border-[var(--border-subtle)] bg-[var(--bg-panel)] px-4 py-3.5 sm:px-5 sm:py-4">
          {turn.sources.length > 0 ? (
            <>
              <MarkdownContent content={turn.answer} />
              <CitationCard
                sources={turn.sources}
                trailingAction={copyButton}
              />
            </>
          ) : (
            <div className="flex items-start justify-between gap-3">
              <MarkdownContent content={turn.answer} />
              {copyButton}
            </div>
          )}
        </div>
      </div>
    </motion.article>
  );
}
