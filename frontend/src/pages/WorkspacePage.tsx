import {
  ArrowUp,
  ArrowUpFromLine,
  ArrowUpRight,
  FileText,
  FileUp,
  Loader2,
  X,
} from "lucide-react";
import { motion } from "motion/react";
import { type FormEvent, useEffect, useRef, useState } from "react";

import {
  askQuestion,
  deleteConversation,
  getConversationMessages,
  listConversations,
} from "../api/chat";
import { ApiError } from "../api/client";
import {
  deleteDocument,
  listDocuments,
  uploadDocument,
} from "../api/documents";
import { ChatMessage } from "../components/ChatMessage";
import { DocumentSidebar } from "../components/DocumentSidebar";
import { TopBar } from "../components/TopBar";
import type { Theme } from "../hooks/useTheme";
import type {
  ChatTurn,
  ConversationSummary,
  DocumentData,
  LoginData,
} from "../types/api";

interface WorkspacePageProps {
  user: LoginData;
  theme: Theme;
  onToggleTheme: () => void;
  onLogout: () => void;
  onError: (message: string) => void;
}

const STARTER_PROMPTS = [
  "Summarize the key points in this document",
  "List the main topics and key takeaways",
  "What key details, dates, or figures are mentioned?",
];

export function WorkspacePage({
  user,
  theme,
  onToggleTheme,
  onLogout,
  onError,
}: WorkspacePageProps) {
  const [documents, setDocuments] = useState<DocumentData[]>([]);
  const [conversations, setConversations] = useState<ConversationSummary[]>([]);
  const [activeDocId, setActiveDocId] = useState<string | null>(null);
  const [activeConversationId, setActiveConversationId] = useState<
    string | null
  >(null);
  const [messagesByConv, setMessagesByConv] = useState<
    Record<string, ChatTurn[]>
  >({});

  const [isLoadingWorkspace, setIsLoadingWorkspace] = useState(true);
  const [isLoadingMessages, setIsLoadingMessages] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [deletingDocId, setDeletingDocId] = useState<string | null>(null);
  const [deletingConvId, setDeletingConvId] = useState<string | null>(null);
  const [query, setQuery] = useState("");
  const [pendingQuery, setPendingQuery] = useState<string | null>(null);
  const [isAsking, setIsAsking] = useState(false);
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);

  const feedEndRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const loadedConversationsRef = useRef<Set<string>>(new Set());
  const documentsRef = useRef<DocumentData[]>([]);
  documentsRef.current = documents;

  useEffect(() => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${Math.min(el.scrollHeight, 128)}px`;
  }, [query]);

  useEffect(() => {
    let cancelled = false;

    const loadWorkspace = async () => {
      try {
        const [docsRes, convsRes] = await Promise.all([
          listDocuments(),
          listConversations(),
        ]);
        if (cancelled) return;
        setDocuments(docsRes.data);
        setConversations(convsRes.data);
      } catch (err) {
        if (!cancelled) {
          onError(
            err instanceof ApiError
              ? err.message
              : "Failed to load workspace data."
          );
        }
      } finally {
        if (!cancelled) setIsLoadingWorkspace(false);
      }
    };

    void loadWorkspace();
    return () => {
      cancelled = true;
    };
  }, [onError]);

  useEffect(() => {
    if (
      !activeConversationId ||
      loadedConversationsRef.current.has(activeConversationId)
    ) {
      return;
    }

    let cancelled = false;
    setIsLoadingMessages(true);

    const loadMessages = async () => {
      try {
        const res = await getConversationMessages(activeConversationId);
        if (cancelled) return;
        loadedConversationsRef.current.add(activeConversationId);
        setMessagesByConv((prev) => ({
          ...prev,
          [activeConversationId]: res.data.messages,
        }));
        setActiveDocId(
          res.data.document_id &&
            documentsRef.current.some(
              (d) => d.document_id === res.data.document_id
            )
            ? res.data.document_id
            : null
        );
      } catch (err) {
        if (!cancelled) {
          onError(
            err instanceof ApiError
              ? err.message
              : "Failed to load conversation."
          );
        }
      } finally {
        if (!cancelled) setIsLoadingMessages(false);
      }
    };

    void loadMessages();
    return () => {
      cancelled = true;
    };
  }, [activeConversationId, onError]);

  const activeDocument =
    documents.find((d) => d.document_id === activeDocId) ?? null;

  const canUploadDocument = !activeDocument && !activeConversationId;

  const activeTurns = activeConversationId
    ? (messagesByConv[activeConversationId] ?? [])
    : [];

  useEffect(() => {
    feedEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [activeTurns.length, pendingQuery, isAsking]);

  const handleUpload = async (file: File) => {
    setIsUploading(true);
    try {
      const res = await uploadDocument(file);
      setDocuments((prev) => [res.data, ...prev]);
      setActiveDocId(res.data.document_id);
      setActiveConversationId(null);
    } catch (err) {
      onError(
        err instanceof ApiError ? err.message : "Failed to upload document."
      );
    } finally {
      setIsUploading(false);
    }
  };

  const handleDeleteDocument = async (documentId: string) => {
    setDeletingDocId(documentId);
    try {
      await deleteDocument(documentId);
      setDocuments((prev) => prev.filter((d) => d.document_id !== documentId));
      if (activeDocId === documentId) {
        setActiveDocId(null);
      }
    } catch (err) {
      onError(
        err instanceof ApiError ? err.message : "Failed to delete document."
      );
    } finally {
      setDeletingDocId(null);
    }
  };

  const handleSelectConversation = (conversationId: string) => {
    setActiveConversationId(conversationId);
    const matched = conversations.find(
      (c) => c.conversation_id === conversationId
    );
    if (
      matched?.document_id &&
      documents.some((d) => d.document_id === matched.document_id)
    ) {
      setActiveDocId(matched.document_id);
    } else {
      setActiveDocId(null);
    }
  };

  const handleDeleteConversation = async (conversationId: string) => {
    setDeletingConvId(conversationId);
    try {
      await deleteConversation(conversationId);
      loadedConversationsRef.current.delete(conversationId);
      setConversations((prev) =>
        prev.filter((c) => c.conversation_id !== conversationId)
      );
      setMessagesByConv((prev) => {
        const next = { ...prev };
        delete next[conversationId];
        return next;
      });
      if (activeConversationId === conversationId) {
        setActiveConversationId(null);
      }
    } catch (err) {
      onError(
        err instanceof ApiError
          ? err.message
          : "Failed to delete conversation."
      );
    } finally {
      setDeletingConvId(null);
    }
  };

  const handleNewChat = () => {
    setActiveConversationId(null);
    setActiveDocId(null);
  };

  const submitQuery = async (text: string) => {
    const trimmed = text.trim();
    if (!trimmed || isAsking) return;
    if (!activeDocId) {
      onError("Upload or select a document first.");
      return;
    }

    const targetConversationId = activeConversationId;
    setPendingQuery(trimmed);
    setIsAsking(true);
    setQuery("");

    try {
      const res = await askQuestion({
        user_query: trimmed,
        document_id: activeDocId,
        conversation_id: targetConversationId,
      });

      const returnedConvId = res.data.conversation_id;
      if (!returnedConvId) {
        throw new Error("Missing conversation ID in response.");
      }

      loadedConversationsRef.current.add(returnedConvId);
      setActiveConversationId(returnedConvId);

      const turn: ChatTurn = {
        id: crypto.randomUUID(),
        conversation_id: returnedConvId,
        document_id: res.data.document_id,
        query: trimmed,
        answer: res.data.answer,
        sources: res.data.sources,
        created_at: res.data.created_at,
      };

      setMessagesByConv((prev) => ({
        ...prev,
        [returnedConvId]: [...(prev[returnedConvId] ?? []), turn],
      }));

      setConversations((prev) => {
        const existing = prev.find((c) => c.conversation_id === returnedConvId);
        const updatedItem: ConversationSummary = {
          conversation_id: returnedConvId,
          title: existing?.title ?? trimmed,
          document_id: activeDocId,
          filename: activeDocument?.filename ?? existing?.filename ?? null,
          updated_at: res.data.created_at,
        };
        return [
          updatedItem,
          ...prev.filter((c) => c.conversation_id !== returnedConvId),
        ];
      });
    } catch (err) {
      setQuery(trimmed);
      onError(
        err instanceof ApiError ? err.message : "Failed to generate answer."
      );
    } finally {
      setPendingQuery(null);
      setIsAsking(false);
    }
  };

  const handleFormSubmit = (e: FormEvent) => {
    e.preventDefault();
    void submitQuery(query);
  };

  return (
    <div className="bg-dot-grid flex h-full bg-[var(--bg-canvas)]">
      <DocumentSidebar
        conversations={conversations}
        activeConversationId={activeConversationId}
        deletingConvId={deletingConvId}
        mobileOpen={mobileSidebarOpen}
        onCloseMobile={() => setMobileSidebarOpen(false)}
        onNewChat={handleNewChat}
        onSelectConversation={handleSelectConversation}
        onDeleteConversation={(conversationId) =>
          void handleDeleteConversation(conversationId)
        }
      />

      <div className="flex min-w-0 flex-1 flex-col">
        <TopBar
          user={user}
          theme={theme}
          onToggleTheme={onToggleTheme}
          onToggleSidebar={() => setMobileSidebarOpen((v) => !v)}
          onLogout={onLogout}
        />

        <main className="relative flex min-h-0 flex-1 flex-col">
          {/* Scrollable answer feed */}
          <div className="flex-1 overflow-y-auto px-4 py-6 sm:px-8">
            <div className="mx-auto max-w-3xl">
              {isLoadingWorkspace || isLoadingMessages ? (
                <div className="mt-20 flex justify-center">
                  <div className="flex items-center gap-2 text-xs text-[var(--text-muted)] font-mono-tech">
                    <Loader2 className="h-4 w-4 animate-spin" />
                    <span>
                      {isLoadingWorkspace
                        ? "Loading workspace..."
                        : "Loading conversation..."}
                    </span>
                  </div>
                </div>
              ) : activeTurns.length > 0 || pendingQuery || isAsking ? (
                <div className="space-y-7 pb-4">
                  {activeTurns.map((turn) => (
                    <ChatMessage key={turn.id} turn={turn} />
                  ))}

                  {pendingQuery && (
                    <motion.div
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="flex justify-end"
                    >
                      <div className="max-w-[80%] rounded-2xl rounded-br-sm bg-[var(--bg-invert)] px-4 py-2.5 text-sm leading-relaxed whitespace-pre-wrap text-[var(--text-invert)]">
                        {pendingQuery}
                      </div>
                    </motion.div>
                  )}

                  {isAsking && (
                    <motion.div
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="flex justify-start"
                    >
                      <div className="flex items-center gap-2.5 rounded-2xl rounded-bl-sm border border-[var(--border-subtle)] bg-[var(--bg-panel)] px-4 py-3 text-xs text-[var(--text-secondary)] font-mono-tech">
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                        <span>Thinking...</span>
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
                    Upload a document to begin
                  </h2>
                  <p className="mt-2 text-xs leading-relaxed text-[var(--text-secondary)]">
                    Upload a PDF or DOCX using the button in the chat bar below
                    to ask questions with source citations.
                  </p>
                  <button
                    type="button"
                    disabled={isUploading || !canUploadDocument}
                    onClick={() => fileInputRef.current?.click()}
                    className="mt-5 inline-flex cursor-pointer items-center gap-1.5 rounded-md bg-[var(--bg-invert)] px-4 py-2 text-xs font-medium text-[var(--text-invert)] disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {isUploading ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    ) : (
                      <ArrowUpFromLine className="h-3.5 w-3.5" />
                    )}
                    <span>{isUploading ? "Uploading..." : "Upload PDF or DOCX"}</span>
                  </button>
                </motion.div>
              ) : (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="mt-14 space-y-2"
                >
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
              {activeDocument && (
                <div className="flex items-center justify-start px-2">
                  <div className="group inline-flex max-w-full items-center gap-1.5 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-panel)]/95 py-1 pr-2 pl-3 text-[11px] text-[var(--text-primary)] font-mono-tech shadow-sm">
                    <FileText className="h-3 w-3 shrink-0 text-[var(--text-muted)]" />
                    <span className="max-w-[240px] truncate">
                      {activeDocument.filename}
                    </span>
                    <button
                      type="button"
                      disabled={
                        deletingDocId === activeDocument.document_id || isAsking
                      }
                      onClick={() =>
                        void handleDeleteDocument(activeDocument.document_id)
                      }
                      aria-label={`Remove ${activeDocument.filename}`}
                      title="Delete document"
                      className={`flex h-4 w-4 shrink-0 cursor-pointer items-center justify-center rounded-full text-[var(--text-muted)] transition-all hover:bg-[var(--bg-elevated)] hover:text-red-400 disabled:cursor-not-allowed ${
                        deletingDocId === activeDocument.document_id
                          ? "opacity-100"
                          : "opacity-100 lg:w-0 lg:overflow-hidden lg:opacity-0 lg:group-hover:w-4 lg:group-hover:opacity-100 lg:focus-visible:w-4 lg:focus-visible:opacity-100"
                      }`}
                    >
                      {deletingDocId === activeDocument.document_id ? (
                        <Loader2 className="h-3 w-3 animate-spin" />
                      ) : (
                        <X className="h-3 w-3" strokeWidth={2} />
                      )}
                    </button>
                  </div>
                </div>
              )}

              <div className="flex items-end gap-2 rounded-[26px] border border-[var(--border-subtle)] bg-[var(--bg-panel)]/95 py-1.5 pr-1.5 pl-2 shadow-sm backdrop-blur-sm transition-colors focus-within:border-[var(--border-strong)]">
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".pdf,.docx"
                  className="hidden"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file && canUploadDocument && !isUploading) {
                      void handleUpload(file);
                    }
                    e.target.value = "";
                  }}
                />

                <button
                  type="button"
                  disabled={!canUploadDocument || isUploading || isAsking}
                  onClick={() => fileInputRef.current?.click()}
                  aria-label="Upload document"
                  title={
                    canUploadDocument
                      ? "Upload PDF or DOCX"
                      : "1 document per chat — click New chat to upload another"
                  }
                  className="flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-full text-[var(--text-secondary)] transition-colors hover:bg-[var(--bg-elevated)] hover:text-[var(--text-primary)] disabled:cursor-not-allowed disabled:opacity-35 disabled:hover:bg-transparent"
                >
                  {isUploading ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <ArrowUpFromLine className="h-4 w-4" strokeWidth={1.85} />
                  )}
                </button>

                <textarea
                  ref={textareaRef}
                  rows={1}
                  value={query}
                  disabled={!activeDocument || isAsking}
                  onChange={(e) => setQuery(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" && !e.shiftKey) {
                      e.preventDefault();
                      void submitQuery(query);
                    }
                  }}
                  placeholder={
                    activeDocument
                      ? `Ask about ${activeDocument.filename}...`
                      : activeConversationId
                        ? "Document deleted — start a new chat to upload another..."
                        : "Upload a document first..."
                  }
                  className="max-h-32 min-h-[38px] flex-1 resize-none bg-transparent py-2 text-sm leading-snug text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none disabled:cursor-not-allowed disabled:opacity-50"
                />

                <motion.button
                  type="submit"
                  disabled={!activeDocument || !query.trim() || isAsking}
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
                <span>Enter to send · Shift+Enter for newline</span>
                <span>{query.length}/2000</span>
              </div>
            </form>
          </div>
        </main>
      </div>
    </div>
  );
}
