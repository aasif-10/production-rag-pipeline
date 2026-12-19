import { ArrowUp, ArrowUpRight, FileUp, Loader2 } from "lucide-react";
import { motion } from "motion/react";
import { type FormEvent, useEffect, useRef, useState } from "react";

import { ApiError } from "../api/client";
import { uploadDocument } from "../api/documents";
import { ChatMessage } from "../components/ChatMessage";
import { DocumentSidebar } from "../components/DocumentSidebar";
import { TopBar } from "../components/TopBar";
import type { Theme } from "../hooks/useTheme";
import type { ChatTurn, DocumentData, LoginData } from "../types/api";

interface WorkspacePageProps {
  user: LoginData;
  theme: Theme;
  onToggleTheme: () => void;
  onLogout: () => void;
  onError: (message: string) => void;
}

const STARTER_PROMPTS = [
  "Summarize the key points in this document",
  "List the main policies or rules mentioned",
  "What metrics, numbers, or deadlines are specified?",
];

export function WorkspacePage({
  user,
  theme,
  onToggleTheme,
  onLogout,
  onError,
}: WorkspacePageProps) {
  const docsStorageKey = `rag_docs_${user.user_id}`;
  const chatsStorageKey = `rag_chats_${user.user_id}`;

  const [documents, setDocuments] = useState<DocumentData[]>(() => {
    try {
      const raw = sessionStorage.getItem(docsStorageKey);
      return raw ? (JSON.parse(raw) as DocumentData[]) : [];
    } catch {
      return [];
    }
  });

  const [activeDocId, setActiveDocId] = useState<string | null>(
    () => documents[0]?.document_id ?? null
  );

  const [chatsByDoc, setChatsByDoc] = useState<Record<string, ChatTurn[]>>(
    () => {
      try {
        const raw = sessionStorage.getItem(chatsStorageKey);
        return raw ? (JSON.parse(raw) as Record<string, ChatTurn[]>) : {};
      } catch {
        return {};
      }
    }
  );

  const [isUploading, setIsUploading] = useState(false);
  const [query, setQuery] = useState("");
  const [isAsking, setIsAsking] = useState(false);
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);

  const feedEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    sessionStorage.setItem(docsStorageKey, JSON.stringify(documents));
  }, [documents, docsStorageKey]);

  useEffect(() => {
    sessionStorage.setItem(chatsStorageKey, JSON.stringify(chatsByDoc));
  }, [chatsByDoc, chatsStorageKey]);

  const activeDocument =
    documents.find((d) => d.document_id === activeDocId) ?? null;

  const activeChatKey = activeDocId ?? "__demo__";
  const activeTurns = chatsByDoc[activeChatKey] ?? [];

  useEffect(() => {
    feedEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [activeTurns.length, isAsking]);

  const handleUpload = async (file: File) => {
    setIsUploading(true);
    try {
      const res = await uploadDocument(file);
      setDocuments((prev) => [res.data, ...prev]);
      setActiveDocId(res.data.document_id);
    } catch (err) {
      onError(
        err instanceof ApiError ? err.message : "Failed to upload document."
      );
    } finally {
      setIsUploading(false);
    }
  };

  const submitQuery = async (text: string) => {
    const trimmed = text.trim();
    if (!trimmed || isAsking) return;

    const targetChatKey = activeDocId ?? "__demo__";
    setIsAsking(true);
    setQuery("");

    await new Promise((resolve) => setTimeout(resolve, 250));

    const docLabel = activeDocument
      ? `"${activeDocument.filename}"`
      : "demo mode (no document selected)";

    const turn: ChatTurn = {
      id: crypto.randomUUID(),
      document_id: targetChatKey,
      query: trimmed,
      answer: `Temporary demo output for ${docLabel}.\n\nYour input was received: "${trimmed}". Connect the backend chat endpoint when ready to return grounded RAG answers and citations.`,
      sources: [],
      created_at: new Date().toISOString(),
    };

    setChatsByDoc((prev) => ({
      ...prev,
      [targetChatKey]: [...(prev[targetChatKey] ?? []), turn],
    }));
    setIsAsking(false);
  };

  const handleFormSubmit = (e: FormEvent) => {
    e.preventDefault();
    void submitQuery(query);
  };

  return (
    <div className="flex h-full flex-col bg-[var(--bg-canvas)]">
      <TopBar
        user={user}
        activeDocument={activeDocument}
        theme={theme}
        onToggleTheme={onToggleTheme}
        onToggleSidebar={() => setMobileSidebarOpen((v) => !v)}
        onLogout={onLogout}
      />

      <div className="flex min-h-0 flex-1">
        <DocumentSidebar
          documents={documents}
          activeDocumentId={activeDocId}
          isUploading={isUploading}
          mobileOpen={mobileSidebarOpen}
          onCloseMobile={() => setMobileSidebarOpen(false)}
          onSelectDocument={(id) => {
            setActiveDocId(id);
          }}
          onUpload={(file) => void handleUpload(file)}
        />

        <main className="bg-dot-grid relative flex min-w-0 flex-1 flex-col">
          {/* Scrollable answer feed */}
          <div className="flex-1 overflow-y-auto px-4 py-6 sm:px-8">
            <div className="mx-auto max-w-3xl">
              {activeTurns.length > 0 || isAsking ? (
                <div className="space-y-7 pb-4">
                  {activeTurns.map((turn) => (
                    <ChatMessage key={turn.id} turn={turn} />
                  ))}

                  {isAsking && (
                    <motion.div
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="flex justify-start"
                    >
                      <div className="flex items-center gap-2.5 rounded-2xl rounded-bl-sm border border-[var(--border-subtle)] bg-[var(--bg-panel)] px-4 py-3 text-xs text-[var(--text-secondary)] font-mono-tech">
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                        <span>Generating temporary demo response...</span>
                      </div>
                    </motion.div>
                  )}

                  <div ref={feedEndRef} />
                </div>
              ) : !activeDocument ? (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="mx-auto mt-16 max-w-md rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-panel)] p-8 text-center"
                >
                  <div className="mx-auto mb-4 flex h-11 w-11 items-center justify-center rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-[var(--text-primary)]">
                    <FileUp className="h-5 w-5" strokeWidth={1.6} />
                  </div>
                  <h2 className="text-base font-semibold tracking-tight text-[var(--text-primary)]">
                    Index a document or try demo chat
                  </h2>
                  <p className="mt-2 text-xs leading-relaxed text-[var(--text-secondary)]">
                    Upload a PDF or DOCX file from the left panel, or type a
                    message below to test the demo Q&amp;A flow.
                  </p>
                  <button
                    type="button"
                    onClick={() => setMobileSidebarOpen(true)}
                    className="mt-5 inline-flex cursor-pointer items-center gap-1.5 rounded-md bg-[var(--bg-invert)] px-4 py-2 text-xs font-medium text-[var(--text-invert)] lg:hidden"
                  >
                    Open upload panel
                  </button>
                </motion.div>
              ) : (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="mt-10 space-y-6"
                >
                  <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-panel)] p-6">
                    <p className="text-[11px] font-medium uppercase tracking-wider text-[var(--text-muted)] font-mono-tech">
                      Active Document
                    </p>
                    <h2 className="mt-1.5 text-lg font-semibold tracking-tight text-[var(--text-primary)]">
                      {activeDocument.filename}
                    </h2>
                    <p className="mt-1 text-xs text-[var(--text-muted)] font-mono-tech">
                      ID: {activeDocument.document_id}
                    </p>
                  </div>

                  <div className="space-y-2">
                    <p className="text-[11px] font-medium uppercase tracking-wider text-[var(--text-muted)]">
                      Suggested Questions
                    </p>
                    <div className="grid gap-2 sm:grid-cols-3">
                      {STARTER_PROMPTS.map((prompt) => (
                        <motion.button
                          key={prompt}
                          type="button"
                          whileTap={{ scale: 0.985 }}
                          onClick={() => void submitQuery(prompt)}
                          className="group flex cursor-pointer items-start justify-between gap-2 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-panel)] p-3.5 text-left text-xs leading-relaxed text-[var(--text-secondary)] transition-colors hover:border-[var(--border-strong)] hover:text-[var(--text-primary)]"
                        >
                          <span>{prompt}</span>
                          <ArrowUpRight className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--text-muted)] transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[var(--text-primary)]" />
                        </motion.button>
                      ))}
                    </div>
                  </div>
                </motion.div>
              )}
            </div>
          </div>

          {/* Floating pill composer with transparent container */}
          <div className="bg-transparent px-4 pt-2 pb-5 sm:px-8">
            <form
              onSubmit={handleFormSubmit}
              className="mx-auto max-w-3xl space-y-2"
            >
              <div className="flex items-center gap-2 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-panel)]/95 py-1.5 pr-1.5 pl-4 shadow-sm backdrop-blur-sm transition-colors focus-within:border-[var(--border-strong)]">
                <textarea
                  rows={1}
                  value={query}
                  disabled={isAsking}
                  onChange={(e) => setQuery(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" && !e.shiftKey) {
                      e.preventDefault();
                      void submitQuery(query);
                    }
                  }}
                  placeholder={
                    activeDocument
                      ? `Ask about ${activeDocument.filename} (demo)...`
                      : "Ask a question (demo mode)..."
                  }
                  className="max-h-32 min-h-[38px] flex-1 resize-none bg-transparent py-2 text-sm leading-snug text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none disabled:cursor-not-allowed disabled:opacity-50"
                />

                <motion.button
                  type="submit"
                  disabled={!query.trim() || isAsking}
                  whileTap={{ scale: 0.94 }}
                  aria-label="Send question"
                  className="flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-full bg-[var(--bg-invert)] text-[var(--text-invert)] transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-35"
                >
                  {isAsking ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <ArrowUp className="h-4 w-4" strokeWidth={2} />
                  )}
                </motion.button>
              </div>

              <div className="flex items-center justify-between px-3 text-[11px] text-[var(--text-muted)] font-mono-tech">
                <span>Enter to send · Shift+Enter for newline · Demo output</span>
                <span>{query.length}/2000</span>
              </div>
            </form>
          </div>
        </main>
      </div>
    </div>
  );
}
