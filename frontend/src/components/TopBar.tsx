import { LogOut, PanelLeft } from "lucide-react";
import { motion } from "motion/react";

import type { Theme } from "../hooks/useTheme";
import type { DocumentData, LoginData } from "../types/api";
import { ThemeToggle } from "./ThemeToggle";

interface TopBarProps {
  user: LoginData;
  activeDocument: DocumentData | null;
  theme: Theme;
  onToggleTheme: () => void;
  onToggleSidebar: () => void;
  onLogout: () => void;
}

export function TopBar({
  user,
  activeDocument,
  theme,
  onToggleTheme,
  onToggleSidebar,
  onLogout,
}: TopBarProps) {
  return (
    <header className="flex h-14 shrink-0 items-center justify-between border-b border-[var(--border-subtle)] bg-[var(--bg-panel)] px-4 lg:px-6">
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={onToggleSidebar}
          aria-label="Toggle documents panel"
          className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-md border border-[var(--border-subtle)] text-[var(--text-secondary)] transition-colors hover:border-[var(--border-strong)] hover:text-[var(--text-primary)] lg:hidden"
        >
          <PanelLeft className="h-4 w-4" strokeWidth={1.75} />
        </button>

        <div className="flex items-center gap-2.5">
          <div className="flex h-7 w-7 items-center justify-center rounded border border-[var(--border-strong)] bg-[var(--bg-invert)] text-[11px] font-semibold tracking-tight text-[var(--text-invert)] font-mono-tech">
            DI
          </div>
          <span className="text-sm font-semibold tracking-tight text-[var(--text-primary)]">
            DocIndex
          </span>
        </div>

        {activeDocument && (
          <div className="hidden items-center gap-2 border-l border-[var(--border-subtle)] pl-3 sm:flex">
            <span className="h-1.5 w-1.5 rounded-full bg-[var(--status-ready)]" />
            <span className="max-w-[220px] truncate text-xs font-medium text-[var(--text-secondary)]">
              {activeDocument.filename}
            </span>
          </div>
        )}
      </div>

      <div className="flex items-center gap-2.5">
        <div className="hidden items-center gap-2 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2.5 py-1.5 sm:flex">
          <span className="text-xs text-[var(--text-secondary)]">{user.email}</span>
          <span className="text-[11px] text-[var(--text-muted)] font-mono-tech">
            {user.user_id}
          </span>
        </div>

        <ThemeToggle theme={theme} onToggle={onToggleTheme} />

        <motion.button
          type="button"
          onClick={onLogout}
          whileTap={{ scale: 0.96 }}
          className="flex h-9 cursor-pointer items-center gap-1.5 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-panel)] px-3 text-xs font-medium text-[var(--text-secondary)] transition-colors hover:border-[var(--border-strong)] hover:text-[var(--text-primary)]"
        >
          <LogOut className="h-3.5 w-3.5" strokeWidth={1.75} />
          <span className="hidden sm:inline">Sign out</span>
        </motion.button>
      </div>
    </header>
  );
}
