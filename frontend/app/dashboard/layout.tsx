"use client";

import Link from "next/link";
import {
  LayoutDashboard,
  FolderKanban,
  FlaskConical,
  Settings,
  Activity,
  LogOut,
} from "lucide-react";
import { useAuthStore } from "@/store/auth.store";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const logout = useAuthStore((state) => state.logout);

  return (
    <div className="flex min-h-screen bg-gray-50">
      {/* Sidebar */}
      <aside className="hidden w-64 flex-col border-r bg-white md:flex">
        <div className="border-b px-6 py-5">
          <h1 className="text-2xl font-bold text-blue-600">
            EvalOps
          </h1>
          <p className="mt-1 text-xs text-gray-500">
            LLM Evaluation Platform
          </p>
        </div>

        <nav className="flex-1 space-y-2 p-4">
          <Link
            href="/dashboard"
            className="flex items-center gap-3 rounded-lg bg-blue-50 px-4 py-3 font-medium text-blue-600"
          >
            <LayoutDashboard size={20} />
            Overview
          </Link>

          <Link
            href="/dashboard/projects"
            className="flex items-center gap-3 rounded-lg px-4 py-3 text-gray-600 hover:bg-gray-100"
          >
            <FolderKanban size={20} />
            Projects
          </Link>

          <Link
            href="/dashboard/experiments"
            className="flex items-center gap-3 rounded-lg px-4 py-3 text-gray-600 hover:bg-gray-100"
          >
            <FlaskConical size={20} />
            Experiments
          </Link>

          <Link
            href="/dashboard/activity"
            className="flex items-center gap-3 rounded-lg px-4 py-3 text-gray-600 hover:bg-gray-100"
          >
            <Activity size={20} />
            Activity
          </Link>
        </nav>

        <div className="border-t p-4">
          <Link
            href="/dashboard/settings"
            className="mb-2 flex items-center gap-3 rounded-lg px-4 py-3 text-gray-600 hover:bg-gray-100"
          >
            <Settings size={20} />
            Settings
          </Link>

          <button
            onClick={logout}
            className="flex w-full items-center gap-3 rounded-lg px-4 py-3 text-red-600 hover:bg-red-50"
          >
            <LogOut size={20} />
            Logout
          </button>
        </div>
      </aside>

      {/* Main content */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex h-16 items-center justify-between border-b bg-white px-6">
          <h2 className="text-lg font-semibold text-gray-800">
            Dashboard
          </h2>

          <span className="text-sm text-gray-500">
            EvalOps Workspace
          </span>
        </header>

        <main className="flex-1 p-6 md:p-8">
          {children}
        </main>
      </div>
    </div>
  );
}
