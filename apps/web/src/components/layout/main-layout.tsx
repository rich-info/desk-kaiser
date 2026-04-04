import { Outlet } from "react-router-dom";
import { Sidebar } from "./sidebar.js";

export function MainLayout() {
  return (
    <div className="flex h-screen">
      <Sidebar />
      <main className="flex-1 overflow-auto p-8">
        <Outlet />
      </main>
    </div>
  );
}
