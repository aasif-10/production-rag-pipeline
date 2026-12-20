import { LogOut, PanelLeft } from "lucide-react";
import { motion } from "motion/react";

import type { Theme } from "../hooks/useTheme";
import type { LoginData } from "../types/api";
import { BrandLogo } from "./BrandLogo";
import { ThemeToggle } from "./ThemeToggle";

interface TopBarProps {
  user: LoginData;
  theme: Theme;
  onToggleTheme: () => void;
  onToggleSidebar: () => void;
  onLogout: () => void;
}

export function TopBar({
  user,
  theme,
  onToggleTheme,
  onToggleSidebar,
  onLogout,
}: TopBarProps) {
  return (
    <header className="flex h-14 shrink-0 items-center justify-between bg-transparent px-4 lg:justify-end lg:px-6">
      <div className="flex items-center gap-3 lg:hidden">
        <button
          type="button"
          onClick={onToggleSidebar}
          aria-label="Toggle documents panel"
          className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-md border border-[var(--border-subtle)] bg-[var(--bg-panel)] text-[var(--text-secondary)] transition-colors hover:border-[var(--border-strong)] hover:text-[var(--text-primary)]"
        >
          <PanelLeft className="h-4 w-4" strokeWidth={1.75} />
        </button>

        <div className="flex items-center gap-2.5">
          <BrandLogo className="h-7 w-7" />
          <span className="text-sm font-semibold tracking-tight text-[var(--text-primary)]">
            Quarry
          </span>
        </div>
      </div>

      <div className="flex items-center gap-2.5">
        <div className="hidden items-center rounded-md border border-[var(--border-subtle)] bg-[var(--bg-panel)] px-2.5 py-1.5 sm:flex">
          <span className="text-xs text-[var(--text-secondary)]">{user.email}</span>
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
