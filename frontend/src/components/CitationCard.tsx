import { ChevronDown, FileText } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";

import type { SourceCitation } from "../types/api";

interface CitationCardProps {
  sources: SourceCitation[];
}

export function CitationCard({ sources }: CitationCardProps) {
  const [expandedIndex, setExpandedIndex] = useState<number | null>(null);

  if (sources.length === 0) return null;

  return (
    <div className="mt-4 border-t border-[var(--border-subtle)] pt-3">
      <p className="mb-2 text-[11px] font-medium uppercase tracking-wider text-[var(--text-muted)]">
        Sources ({sources.length})
      </p>

      <div className="flex flex-wrap gap-1.5">
        {sources.map((source, idx) => {
          const isOpen = expandedIndex === idx;
          return (
            <button
              key={`${source.document_id}-${idx}`}
              type="button"
              onClick={() => setExpandedIndex(isOpen ? null : idx)}
              className={`inline-flex cursor-pointer items-center gap-1.5 rounded border px-2.5 py-1 text-[11px] transition-colors font-mono-tech ${
                isOpen
                  ? "border-[var(--border-strong)] bg-[var(--bg-elevated)] text-[var(--text-primary)]"
                  : "border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-[var(--text-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--text-primary)]"
              }`}
            >
              <FileText className="h-3 w-3 shrink-0" strokeWidth={1.6} />
              <span className="max-w-[160px] truncate">{source.file_name}</span>
              {source.page_number !== null && (
                <span className="text-[var(--text-muted)]">
                  p.{source.page_number}
                </span>
              )}
              <ChevronDown
                className={`h-3 w-3 transition-transform duration-150 ${
                  isOpen ? "rotate-180" : ""
                }`}
              />
            </button>
          );
        })}
      </div>

      <AnimatePresence initial={false}>
        {expandedIndex !== null && sources[expandedIndex] && (
          <motion.div
            key={expandedIndex}
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.16 }}
            className="overflow-hidden"
          >
            <div className="mt-2.5 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3">
              <div className="mb-1.5 flex items-center justify-between text-[11px] text-[var(--text-muted)] font-mono-tech">
                <span>
                  {sources[expandedIndex].file_name}
                  {sources[expandedIndex].page_number !== null
                    ? ` · Page ${sources[expandedIndex].page_number}`
                    : ""}
                </span>
                <span>{sources[expandedIndex].document_id.slice(0, 8)}</span>
              </div>
              <p className="text-xs leading-relaxed text-[var(--text-secondary)]">
                {sources[expandedIndex].snippet}
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
