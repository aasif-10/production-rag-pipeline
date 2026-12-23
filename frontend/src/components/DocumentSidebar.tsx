import { Loader2, MessageSquare, Plus, Trash2, X } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";

import type { ConversationSummary } from "../types/api";
import { BrandLogo } from "./BrandLogo";

interface DocumentSidebarProps {
  conversations: ConversationSummary[];
  activeConversationId: string | null;
  deletingConvId: string | null;
  mobileOpen: boolean;
  onCloseMobile: () => void;
  onNewChat: () => void;
  onSelectConversation: (conversationId: string) => void;
  onDeleteConversation: (conversationId: string) => void;
}

export function DocumentSidebar({
  conversations,
  activeConversationId,
  deletingConvId,
  mobileOpen,
  onCloseMobile,
  onNewChat,
  onSelectConversation,
  onDeleteConversation,
}: DocumentSidebarProps) {
  const content = (
    <div className="flex h-full flex-col">
      <div className="flex h-14 shrink-0 items-center justify-between px-4">
        <div className="flex items-center gap-2.5">
          <BrandLogo className="h-7 w-7" />
          <span className="text-sm font-semibold tracking-tight text-[var(--text-primary)]">
            Quarry
          </span>
        </div>

        <button
          type="button"
          onClick={onCloseMobile}
          aria-label="Close sidebar"
          className="flex h-7 w-7 cursor-pointer items-center justify-center rounded border border-[var(--border-subtle)] text-[var(--text-secondary)] lg:hidden"
        >
          <X className="h-3.5 w-3.5" />
        </button>
      </div>

      <div className="p-3.5 pt-1 pb-2">
        <button
          type="button"
          onClick={() => {
            onNewChat();
            onCloseMobile();
          }}
          className="flex w-full cursor-pointer items-center justify-center gap-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 py-2 text-xs font-medium text-[var(--text-primary)] transition-colors hover:border-[var(--border-strong)] hover:bg-[var(--bg-elevated)]"
        >
          <Plus className="h-3.5 w-3.5" strokeWidth={1.8} />
          <span>New chat</span>
        </button>
      </div>

      <div className="flex items-center justify-between px-4 pt-2.5 pb-2">
        <span className="text-[11px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
          Conversations
        </span>
        <span className="rounded-full bg-[var(--bg-elevated)] px-2 py-0.5 text-[11px] text-[var(--text-muted)] font-mono-tech">
          {conversations.length}
        </span>
      </div>

      <div className="flex-1 space-y-1 overflow-y-auto px-2 pb-4">
        {conversations.length === 0 ? (
          <div className="px-2 py-8 text-center">
            <p className="text-xs text-[var(--text-muted)]">
              No conversations yet.
            </p>
          </div>
        ) : (
          conversations.map((conv) => {
            const isActive = conv.conversation_id === activeConversationId;
            const isDeleting = deletingConvId === conv.conversation_id;
            return (
              <div
                key={conv.conversation_id}
                className={`group relative flex items-center gap-1 rounded-md transition-colors ${
                  isActive
                    ? "bg-[var(--bg-elevated)] text-[var(--text-primary)]"
                    : "text-[var(--text-secondary)] hover:bg-[var(--bg-elevated)]/60 hover:text-[var(--text-primary)]"
                }`}
              >
                {isActive && (
                  <motion.span
                    layoutId="active-convo-indicator"
                    transition={{
                      type: "spring",
                      stiffness: 450,
                      damping: 35,
                    }}
                    className="absolute top-2 bottom-2 left-0 w-[2px] rounded-full bg-[var(--text-primary)]"
                  />
                )}

                <button
                  type="button"
                  onClick={() => {
                    onSelectConversation(conv.conversation_id);
                    onCloseMobile();
                  }}
                  className="flex min-w-0 flex-1 cursor-pointer items-start gap-2.5 py-2.5 pl-3 text-left"
                >
                  <MessageSquare
                    className="mt-0.5 h-4 w-4 shrink-0 text-[var(--text-muted)]"
                    strokeWidth={1.6}
                  />

                  <div className="min-w-0 flex-1">
                    <p className="truncate text-xs font-medium">{conv.title}</p>
                    {conv.filename && (
                      <p className="mt-0.5 truncate text-[11px] text-[var(--text-muted)] font-mono-tech">
                        {conv.filename}
                      </p>
                    )}
                  </div>
                </button>

                <button
                  type="button"
                  disabled={isDeleting}
                  onClick={() => onDeleteConversation(conv.conversation_id)}
                  aria-label={`Delete conversation ${conv.title}`}
                  title="Delete conversation"
                  className={`mr-1.5 flex h-7 w-7 shrink-0 cursor-pointer items-center justify-center rounded text-[var(--text-muted)] transition-opacity hover:bg-[var(--bg-canvas)] hover:text-red-400 disabled:cursor-not-allowed disabled:opacity-60 ${
                    isDeleting
                      ? "opacity-100"
                      : "opacity-100 lg:opacity-0 lg:group-hover:opacity-100 lg:focus-visible:opacity-100"
                  }`}
                >
                  {isDeleting ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <Trash2 className="h-3.5 w-3.5" strokeWidth={1.6} />
                  )}
                </button>
              </div>
            );
          })
        )}
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop full-height rail */}
      <aside className="hidden h-full w-[288px] shrink-0 flex-col border-r border-[var(--border-subtle)] bg-[var(--bg-panel)]/95 backdrop-blur-sm lg:flex">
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
              className="relative z-50 h-full w-[290px] border-r border-[var(--border-subtle)] bg-[var(--bg-panel)]"
            >
              {content}
            </motion.aside>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}
