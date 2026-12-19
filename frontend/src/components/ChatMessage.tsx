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
        <div className="max-w-[88%] rounded-2xl rounded-bl-sm border border-[var(--border-subtle)] bg-[var(--bg-panel)] px-4 py-3.5 sm:px-5 sm:py-4">
          <p className="whitespace-pre-wrap text-[14.5px] leading-[1.7] text-[var(--text-primary)]">
            {turn.answer}
          </p>

          <CitationCard sources={turn.sources} />

          <div className="mt-2.5 flex justify-end">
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
        </div>
      </div>
    </motion.article>
  );
}
