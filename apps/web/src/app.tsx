import { BrowserRouter, Routes, Route, Navigate, Outlet } from "react-router-dom";
import { QueryClientProvider } from "@tanstack/react-query";
import { useEffect } from "react";
import { queryClient } from "./lib/query-client.js";
import { MainLayout } from "./components/layout/main-layout.js";
import { DashboardPage } from "./pages/dashboard.js";
import { AgentsPage } from "./pages/agents.js";
import { TasksPage } from "./pages/tasks.js";
import { SettingsPage } from "./pages/settings.js";
import { ChatPage } from "./pages/chat.js";
import { IntegrationsPage } from "./pages/integrations.js";
import { LoginPage } from "./pages/login.js";
import { RegisterPage } from "./pages/register.js";
import { SetupPage } from "./pages/setup.js";
import { useAuthStore } from "./stores/auth-store.js";
import { api } from "./lib/api-client.js";

function AuthGuard() {
  const { isAuthenticated, setupComplete, setSetupComplete } = useAuthStore();

  useEffect(() => {
    if (setupComplete === null) {
      api
        .get<{ setupComplete: boolean }>("/setup/status")
        .then((res) => setSetupComplete(res.setupComplete))
        .catch(() => setSetupComplete(false));
    }
  }, [setupComplete, setSetupComplete]);

  if (setupComplete === null) return null; // loading
  if (!setupComplete) return <Navigate to="/setup" replace />;
  if (!isAuthenticated) return <Navigate to="/login" replace />;
  return <Outlet />;
}

export function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <Routes>
          {/* Public routes */}
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/setup" element={<SetupPage />} />

          {/* Protected routes */}
          <Route element={<AuthGuard />}>
            <Route element={<MainLayout />}>
              <Route path="/" element={<DashboardPage />} />
              <Route path="/agents" element={<AgentsPage />} />
              <Route path="/tasks" element={<TasksPage />} />
              <Route path="/integrations" element={<IntegrationsPage />} />
              <Route path="/settings" element={<SettingsPage />} />
            </Route>
            {/* Chat gets full height without p-8 padding */}
            <Route path="/chat/:type" element={<div className="flex h-screen"><ChatPage /></div>} />
          </Route>
        </Routes>
      </BrowserRouter>
    </QueryClientProvider>
  );
}
