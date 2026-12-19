import { useCallback, useState } from "react";

import { ErrorToast, type ErrorNotification } from "./components/ErrorToast";
import { useAuth } from "./hooks/useAuth";
import { useTheme } from "./hooks/useTheme";
import { LoginPage } from "./pages/LoginPage";
import { WorkspacePage } from "./pages/WorkspacePage";

export function App() {
  const { theme, toggleTheme } = useTheme();
  const { user, signIn, signOut } = useAuth();
  const [errorNotification, setErrorNotification] =
    useState<ErrorNotification | null>(null);

  const showError = useCallback((message: string) => {
    setErrorNotification({ id: Date.now(), message });
  }, []);

  const dismissError = useCallback(() => {
    setErrorNotification(null);
  }, []);

  return (
    <>
      <ErrorToast error={errorNotification} onDismiss={dismissError} />
      {!user ? (
        <LoginPage
          theme={theme}
          onToggleTheme={toggleTheme}
          onLogin={signIn}
          onError={showError}
        />
      ) : (
        <WorkspacePage
          user={user}
          theme={theme}
          onToggleTheme={toggleTheme}
          onLogout={() => void signOut()}
          onError={showError}
        />
      )}
    </>
  );
}

export default App;
