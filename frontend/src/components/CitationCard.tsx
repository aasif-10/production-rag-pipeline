import { ChevronDown, FileText } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { type ReactNode, useState } from "react";

import type { SourceCitation } from "../types/api";

interface CitationCardProps {
  sources: SourceCitation[];
  trailingAction?: ReactNode;
}

export function CitationCard({ sources, trailingAction }: CitationCardProps) {
  const [isOpen, setIsOpen] = useState(false);

  if (sources.length === 0) return null;

  return (
    <div className="mt-3 border-t border-[var(--border-subtle)] pt-2.5">
      <div className="flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={() => setIsOpen((v) => !v)}
          className={`inline-flex cursor-pointer items-center gap-1.5 rounded-md border px-2.5 py-1 text-[11px] transition-colors font-mono-tech ${
            isOpen
              ? "border-[var(--border-strong)] bg-[var(--bg-elevated)] text-[var(--text-primary)]"
              : "border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-[var(--text-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--text-primary)]"
          }`}
        >
          <FileText className="h-3 w-3 shrink-0" strokeWidth={1.6} />
          <span>Sources ({sources.length})</span>
          <ChevronDown
            className={`h-3 w-3 transition-transform duration-150 ${
              isOpen ? "rotate-180" : ""
            }`}
          />
        </button>

        {trailingAction}
      </div>

      <AnimatePresence initial={false}>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.16 }}
            className="overflow-hidden"
          >
            <div className="mt-2.5 max-h-56 space-y-2 overflow-y-auto pr-0.5">
              {sources.map((source, idx) => (
                <div
                  key={`${source.document_id}-${idx}`}
                  className="rounded-md border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-2.5"
                >
                  <div className="mb-1 text-[11px] text-[var(--text-muted)] font-mono-tech">
                    <span>
                      {source.file_name}
                      {source.page_number !== null
                        ? ` · Page ${source.page_number}`
                        : ""}
                    </span>
                  </div>
                  <p className="text-xs leading-relaxed text-[var(--text-secondary)]">
                    {source.snippet}
                  </p>
                </div>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
