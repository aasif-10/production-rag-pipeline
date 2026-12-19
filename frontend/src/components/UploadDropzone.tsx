import { ArrowUpFromLine, Loader2 } from "lucide-react";
import { motion } from "motion/react";
import { useRef, useState } from "react";

interface UploadDropzoneProps {
  isUploading: boolean;
  error: string | null;
  onUpload: (file: File) => void;
}

export function UploadDropzone({
  isUploading,
  error,
  onUpload,
}: UploadDropzoneProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [isDragging, setIsDragging] = useState(false);

  const handleFiles = (files: FileList | null) => {
    const file = files?.[0];
    if (file && !isUploading) {
      onUpload(file);
    }
  };

  return (
    <div className="space-y-2">
      <motion.div
        role="button"
        tabIndex={0}
        onClick={() => !isUploading && inputRef.current?.click()}
        onKeyDown={(e) => {
          if ((e.key === "Enter" || e.key === " ") && !isUploading) {
            e.preventDefault();
            inputRef.current?.click();
          }
        }}
        onDragOver={(e) => {
          e.preventDefault();
          setIsDragging(true);
        }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setIsDragging(false);
          handleFiles(e.dataTransfer.files);
        }}
        whileTap={{ scale: isUploading ? 1 : 0.985 }}
        className={`group flex cursor-pointer flex-col items-center justify-center rounded-lg border border-dashed px-4 py-5 text-center transition-colors ${
          isDragging
            ? "border-[var(--text-primary)] bg-[var(--bg-elevated)]"
            : "border-[var(--border-subtle)] bg-[var(--bg-canvas)] hover:border-[var(--border-strong)] hover:bg-[var(--bg-elevated)]"
        } ${isUploading ? "pointer-events-none opacity-75" : ""}`}
      >
        <input
          ref={inputRef}
          type="file"
          accept=".pdf,.docx"
          className="hidden"
          onChange={(e) => {
            handleFiles(e.target.files);
            e.target.value = "";
          }}
        />

        <div className="mb-2.5 flex h-9 w-9 items-center justify-center rounded-md border border-[var(--border-subtle)] bg-[var(--bg-panel)] text-[var(--text-primary)] transition-transform duration-150 group-hover:-translate-y-0.5">
          {isUploading ? (
            <Loader2 className="h-4 w-4 animate-spin" strokeWidth={1.75} />
          ) : (
            <ArrowUpFromLine className="h-4 w-4" strokeWidth={1.75} />
          )}
        </div>

        <p className="text-xs font-medium text-[var(--text-primary)]">
          {isUploading ? "Indexing into vector store..." : "Upload document"}
        </p>
        <p className="mt-1 text-[11px] text-[var(--text-muted)] font-mono-tech">
          PDF or DOCX
        </p>
      </motion.div>

      {error && (
        <p className="rounded-md border border-[var(--status-error)]/40 bg-[var(--status-error-bg)] px-2.5 py-2 text-xs text-[var(--status-error)]">
          {error}
        </p>
      )}
    </div>
  );
}
