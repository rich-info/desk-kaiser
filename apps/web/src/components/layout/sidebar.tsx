import { Link, useLocation, useNavigate } from "react-router-dom";
import { LayoutDashboard, Bot, ListTodo, Plug, Settings, Bell, LogOut } from "lucide-react";
import { cn, Button, Badge } from "@desk-kaiser/ui";
import { useEffect, useState } from "react";
import { useAuthStore } from "../../stores/auth-store.js";
import { api } from "../../lib/api-client.js";

const navItems = [
  { href: "/", label: "Dashboard", icon: LayoutDashboard },
  { href: "/agents", label: "Agenten", icon: Bot },
  { href: "/tasks", label: "Aufgaben", icon: ListTodo },
  { href: "/integrations", label: "Integrationen", icon: Plug },
  { href: "/settings", label: "Einstellungen", icon: Settings },
];

export function Sidebar() {
  const location = useLocation();
  const navigate = useNavigate();
  const { user, logout } = useAuthStore();
  const [unreadCount, setUnreadCount] = useState(0);

  useEffect(() => {
    api
      .get<{ count: number }>("/notifications/unread-count")
      .then((r) => setUnreadCount(r.count))
      .catch(() => {});
    const interval = setInterval(() => {
      api
        .get<{ count: number }>("/notifications/unread-count")
        .then((r) => setUnreadCount(r.count))
        .catch(() => {});
    }, 30_000);
    return () => clearInterval(interval);
  }, []);

  return (
    <aside className="flex h-full w-64 flex-col border-r bg-card">
      <div className="flex h-16 items-center justify-between border-b px-6">
        <h1 className="text-xl font-bold">Desk Kaiser</h1>
        <button
          className="relative p-1 text-muted-foreground hover:text-foreground"
          onClick={() => navigate("/notifications")}
          title="Benachrichtigungen"
        >
          <Bell className="h-5 w-5" />
          {unreadCount > 0 && (
            <span className="absolute -right-1 -top-1 flex h-4 w-4 items-center justify-center rounded-full bg-destructive text-[10px] text-destructive-foreground">
              {unreadCount > 9 ? "9+" : unreadCount}
            </span>
          )}
        </button>
      </div>
      <nav className="flex-1 space-y-1 p-4">
        {navItems.map((item) => (
          <Link
            key={item.href}
            to={item.href}
            className={cn(
              "flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition-colors hover:bg-accent",
              location.pathname === item.href ? "bg-accent text-accent-foreground" : "text-muted-foreground",
            )}
          >
            <item.icon className="h-4 w-4" />
            {item.label}
          </Link>
        ))}
      </nav>
      {user && (
        <div className="border-t p-4">
          <div className="flex items-center justify-between">
            <span className="truncate text-sm text-muted-foreground">{user.name ?? user.email}</span>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => {
                logout();
                navigate("/login");
              }}
              title="Abmelden"
            >
              <LogOut className="h-4 w-4" />
            </Button>
          </div>
        </div>
      )}
    </aside>
  );
}
