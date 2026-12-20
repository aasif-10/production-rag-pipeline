import { ArrowRight, Eye, EyeOff, Loader2 } from "lucide-react";
import { motion } from "motion/react";
import { type FormEvent, useState } from "react";

import { ApiError } from "../api/client";
import { BrandLogo } from "../components/BrandLogo";
import { ThemeToggle } from "../components/ThemeToggle";
import type { Theme } from "../hooks/useTheme";
import type { LoginData, LoginRequest } from "../types/api";

interface LoginPageProps {
  theme: Theme;
  onToggleTheme: () => void;
  onLogin: (credentials: LoginRequest) => Promise<LoginData>;
  onError: (message: string) => void;
}

export function LoginPage({
  theme,
  onToggleTheme,
  onLogin,
  onError,
}: LoginPageProps) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      await onLogin({ email: email.trim(), password });
    } catch (err) {
      if (err instanceof ApiError) {
        onError(err.message);
      } else {
        onError("Unable to reach server. Is the backend running?");
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="bg-dot-grid relative flex min-h-full flex-col items-center justify-center px-4 py-10">
      <div className="absolute top-5 right-5">
        <ThemeToggle theme={theme} onToggle={onToggleTheme} />
      </div>

      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.25 }}
        className="w-full max-w-[390px] rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-panel)] p-7 shadow-sm"
      >
        <div className="mb-6 flex items-center gap-3">
          <BrandLogo className="h-9 w-9" />
          <div>
            <h1 className="text-base font-semibold tracking-tight text-[var(--text-primary)]">
              Quarry
            </h1>
            <p className="text-xs text-[var(--text-muted)]">
              Document Q&amp;A Workspace
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label
              htmlFor="email"
              className="mb-1.5 block text-xs font-medium text-[var(--text-secondary)]"
            >
              Email
            </label>
            <input
              id="email"
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="user1@example.com"
              className="w-full rounded-md border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 py-2.5 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--border-strong)] focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="password"
              className="mb-1.5 block text-xs font-medium text-[var(--text-secondary)]"
            >
              Password
            </label>
            <div className="relative">
              <input
                id="password"
                type={showPassword ? "text" : "password"}
                required
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full rounded-md border border-[var(--border-subtle)] bg-[var(--bg-canvas)] py-2.5 pr-10 pl-3 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--border-strong)] focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setShowPassword((v) => !v)}
                aria-label={showPassword ? "Hide password" : "Show password"}
                className="absolute top-1/2 right-2.5 flex h-7 w-7 -translate-y-1/2 cursor-pointer items-center justify-center rounded text-[var(--text-muted)] transition-colors hover:text-[var(--text-primary)]"
              >
                {showPassword ? (
                  <EyeOff className="h-4 w-4" strokeWidth={1.75} />
                ) : (
                  <Eye className="h-4 w-4" strokeWidth={1.75} />
                )}
              </button>
            </div>
          </div>

          <motion.button
            type="submit"
            disabled={isSubmitting}
            whileTap={{ scale: 0.985 }}
            className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-md bg-[var(--bg-invert)] px-4 py-2.5 text-sm font-medium text-[var(--text-invert)] transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isSubmitting ? (
              <Loader2 className="h-4 w-4 animate-spin" strokeWidth={1.75} />
            ) : (
              <>
                <span>Continue</span>
                <ArrowRight className="h-4 w-4" strokeWidth={1.75} />
              </>
            )}
          </motion.button>
        </form>
      </motion.div>
    </div>
  );
}
