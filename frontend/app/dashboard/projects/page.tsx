
"use client";

import { useEffect, useState } from "react";
import { FolderKanban, Plus, Calendar, ArrowRight } from "lucide-react";
import Link from "next/link";
import { useAuthStore } from "@/store/auth.store";
import {
  getProjects,
  type Project,
} from "@/services/project.service";

export default function ProjectsPage() {
  const token = useAuthStore((state) => state.token);

  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchProjects = async () => {
      if (!token) {
        setError("Please login again to continue.");
        setLoading(false);
        return;
      }

      try {
        const data = await getProjects(token);
        setProjects(data);
      } catch (err) {
        console.error("Failed to fetch projects:", err);
        setError("Unable to load projects. Please try again.");
      } finally {
        setLoading(false);
      }
    };

    fetchProjects();
  }, [token]);

  return (
    <div className="space-y-8">

      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">
            Projects
          </h1>
          <p className="mt-2 text-gray-500">
            Manage your LLM evaluation projects.
          </p>
        </div>

        <button
          className="flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-white hover:bg-blue-700"
        >
          <Plus size={18} />
          Create Project
        </button>
      </div>

      {loading && (
        <div className="py-16 text-center text-gray-500">
          Loading projects...
        </div>
      )}

      {!loading && error && (
        <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-red-600">
          {error}
        </div>
      )}

      {!loading && !error && projects.length === 0 && (
        <div className="rounded-xl border border-dashed border-gray-300 bg-white py-16 text-center">
          <FolderKanban
            size={42}
            className="mx-auto text-gray-400"
          />

          <h2 className="mt-4 text-xl font-semibold text-gray-800">
            No projects yet
          </h2>

          <p className="mt-2 text-gray-500">
            Create your first project to get started.
          </p>
        </div>
      )}

      {!loading && !error && projects.length > 0 && (
        <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {projects.map((project) => (
            <div
              key={project.id}
              className="rounded-xl border border-gray-200 bg-white p-6 transition hover:shadow-md"
            >
              <div className="flex items-start justify-between">
                <div className="rounded-lg bg-blue-50 p-3">
                  <FolderKanban
                    size={22}
                    className="text-blue-600"
                  />
                </div>

                <span className="text-xs text-gray-400">
                  #{project.id}
                </span>
              </div>

              <h2 className="mt-5 text-xl font-semibold text-gray-900">
                {project.name}
              </h2>

              <p className="mt-2 min-h-12 text-sm text-gray-500">
                {project.description || "No description provided."}
              </p>

              <div className="mt-5 flex items-center justify-between border-t pt-4">
                <span className="flex items-center gap-2 text-xs text-gray-400">
                  <Calendar size={14} />
                  {new Date(project.created_at).toLocaleDateString()}
                </span>

                <Link
                  href={`/dashboard/projects/${project.id}`}
                  className="flex items-center gap-2 text-sm font-medium text-blue-600 hover:text-blue-700"
                >
                  View Project
                  <ArrowRight size={16} />
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}

    </div>
  );
}
