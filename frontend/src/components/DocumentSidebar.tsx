import { FileText, X } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";

import type { DocumentData } from "../types/api";
import { UploadDropzone } from "./UploadDropzone";

interface DocumentSidebarProps {
  documents: DocumentData[];
  activeDocumentId: string | null;
  isUploading: boolean;
  uploadError: string | null;
  mobileOpen: boolean;
  onCloseMobile: () => void;
  onSelectDocument: (documentId: string) => void;
  onUpload: (file: File) => void;
}

export function DocumentSidebar({
  documents,
  activeDocumentId,
  isUploading,
  uploadError,
  mobileOpen,
  onCloseMobile,
  onSelectDocument,
  onUpload,
}: DocumentSidebarProps) {
  const content = (
    <div className="flex h-full flex-col bg-[var(--bg-panel)]">
      <div className="flex items-center justify-between border-b border-[var(--border-subtle)] px-4 py-3 lg:hidden">
        <span className="text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
          Documents
        </span>
        <button
          type="button"
          onClick={onCloseMobile}
          aria-label="Close documents panel"
          className="flex h-7 w-7 cursor-pointer items-center justify-center rounded border border-[var(--border-subtle)] text-[var(--text-secondary)]"
        >
          <X className="h-3.5 w-3.5" />
        </button>
      </div>

      <div className="border-b border-[var(--border-subtle)] p-4">
        <UploadDropzone
          isUploading={isUploading}
          error={uploadError}
          onUpload={onUpload}
        />
      </div>

      <div className="flex items-center justify-between px-4 pt-4 pb-2">
        <span className="text-[11px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
          Indexed Library
        </span>
        <span className="text-[11px] text-[var(--text-muted)] font-mono-tech">
          {documents.length}
        </span>
      </div>

      <div className="flex-1 space-y-1 overflow-y-auto px-2 pb-4">
        {documents.length === 0 ? (
          <div className="px-2 py-8 text-center">
            <p className="text-xs text-[var(--text-muted)]">
              No documents uploaded in this session yet.
            </p>
          </div>
        ) : (
          documents.map((doc) => {
            const isActive = doc.document_id === activeDocumentId;
            return (
              <button
                key={doc.document_id}
                type="button"
                onClick={() => {
                  onSelectDocument(doc.document_id);
                  onCloseMobile();
                }}
                className={`relative flex w-full cursor-pointer items-start gap-2.5 rounded-md px-3 py-2.5 text-left transition-colors ${
                  isActive
                    ? "bg-[var(--bg-elevated)] text-[var(--text-primary)]"
                    : "text-[var(--text-secondary)] hover:bg-[var(--bg-elevated)]/60 hover:text-[var(--text-primary)]"
                }`}
              >
                {isActive && (
                  <motion.span
                    layoutId="active-doc-indicator"
                    transition={{ type: "spring", stiffness: 450, damping: 35 }}
                    className="absolute top-2 bottom-2 left-0 w-[2px] rounded-full bg-[var(--text-primary)]"
                  />
                )}

                <FileText
                  className="mt-0.5 h-4 w-4 shrink-0 text-[var(--text-muted)]"
                  strokeWidth={1.6}
                />

                <div className="min-w-0 flex-1">
                  <p className="truncate text-xs font-medium">{doc.filename}</p>
                  <div className="mt-1 flex items-center gap-2 text-[11px] text-[var(--text-muted)] font-mono-tech">
                    <span className="inline-flex items-center gap-1">
                      <span className="h-1.5 w-1.5 rounded-full bg-[var(--status-ready)]" />
                      {doc.status}
                    </span>
                    <span>·</span>
                    <span>{doc.document_id.slice(0, 8)}</span>
                  </div>
                </div>
              </button>
            );
          })
        )}
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop rail */}
      <aside className="hidden w-[300px] shrink-0 border-r border-[var(--border-subtle)] lg:block">
        {content}
      </aside>

      {/* Mobile slide-over drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <div className="fixed inset-0 z-40 flex lg:hidden">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={onCloseMobile}
              className="fixed inset-0 bg-black/50 backdrop-blur-[1px]"
            />
            <motion.aside
              initial={{ x: "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: "-100%" }}
              transition={{ type: "spring", stiffness: 360, damping: 34 }}
              className="relative z-50 h-full w-[290px] border-r border-[var(--border-subtle)]"
            >
              {content}
            </motion.aside>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}
