import { useAuth } from "./hooks/useAuth";
import { useTheme } from "./hooks/useTheme";
import { LoginPage } from "./pages/LoginPage";
import { WorkspacePage } from "./pages/WorkspacePage";

export function App() {
  const { theme, toggleTheme } = useTheme();
  const { user, signIn, signOut } = useAuth();

  if (!user) {
    return (
      <LoginPage
        theme={theme}
        onToggleTheme={toggleTheme}
        onLogin={signIn}
      />
    );
  }

  return (
    <WorkspacePage
      user={user}
      theme={theme}
      onToggleTheme={toggleTheme}
      onLogout={() => void signOut()}
    />
  );
}

export default App;
