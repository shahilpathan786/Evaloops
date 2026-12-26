
"use client";

import { useEffect, useState } from "react";
import {
  FolderKanban,
  Plus,
  Calendar,
  ArrowRight,
  X,
} from "lucide-react";
import Link from "next/link";
import { useAuthStore } from "@/store/auth.store";
import {
  getProjects,
  createProject,
  type Project,
} from "@/services/project.service";

export default function ProjectsPage() {
  const token = useAuthStore((state) => state.token);

  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [projectName, setProjectName] = useState("");
  const [description, setDescription] = useState("");
  const [isCreating, setIsCreating] = useState(false);
  const [createError, setCreateError] = useState("");

  useEffect(() => {
    let cancelled = false;

    const fetchProjects = async () => {
      setError("");
      setLoading(true);

      if (!token) {
        setError("Please login again to continue.");
        setLoading(false);
        return;
      }

      try {
        const data = await getProjects(token);

        if (!cancelled) {
          setProjects(data);
        }
      } catch (err) {
        console.error("Failed to fetch projects:", err);

        if (!cancelled) {
          setError("Unable to load projects. Please try again.");
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    fetchProjects();

    return () => {
      cancelled = true;
    };
  }, [token]);

  const handleCreateProject = async (
    e: React.FormEvent<HTMLFormElement>
  ) => {
    e.preventDefault();
    setCreateError("");

    if (!token) {
      setCreateError("Please login again.");
      return;
    }

    if (!projectName.trim()) {
      setCreateError("Project name is required.");
      return;
    }

    setIsCreating(true);

    try {
      const newProject = await createProject(
        {
          name: projectName.trim(),
          description: description.trim() || undefined,
        },
        token
      );

      setProjects((prev) => [newProject, ...prev]);

      setProjectName("");
      setDescription("");
      setIsModalOpen(false);
    } catch (err: any) {
      console.error("Failed to create project:", err);

      setCreateError(
        err.response?.data?.detail ||
        "Failed to create project. Please try again."
      );
    } finally {
      setIsCreating(false);
    }
  };

  return (
    <div className="space-y-8">

      {/* Header */}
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
          onClick={() => {
            setCreateError("");
            setIsModalOpen(true);
          }}
          className="flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-white hover:bg-blue-700"
        >
          <Plus size={18} />
          Create Project
        </button>
      </div>

      {/* Loading */}
      {loading && (
        <div className="py-16 text-center text-gray-500">
          Loading projects...
        </div>
      )}

      {/* Error */}
      {!loading && error && (
        <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-red-600">
          {error}
        </div>
      )}

      {/* Empty State */}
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

      {/* Projects Grid */}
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

      {/* Create Project Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-4">
          <div className="w-full max-w-lg rounded-xl bg-white p-6 shadow-xl">

            <div className="mb-6 flex items-center justify-between">
              <div>
                <h2 className="text-xl font-bold text-gray-900">
                  Create New Project
                </h2>
                <p className="mt-1 text-sm text-gray-500">
                  Set up a new LLM evaluation project.
                </p>
              </div>

              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                disabled={isCreating}
                className="rounded-lg p-2 text-gray-500 hover:bg-gray-100"
              >
                <X size={20} />
              </button>
            </div>

            <form
              onSubmit={handleCreateProject}
              className="space-y-5"
            >
              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700">
                  Project Name
                </label>

                <input
                  type="text"
                  value={projectName}
                  onChange={(e) => setProjectName(e.target.value)}
                  placeholder="e.g. Customer Support LLM"
                  maxLength={120}
                  required
                  className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-blue-500"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700">
                  Description
                </label>

                <textarea
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Describe what this project is about..."
                  rows={4}
                  className="w-full resize-none rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-blue-500"
                />
              </div>

              {createError && (
                <p className="text-sm text-red-600">
                  {createError}
                </p>
              )}

              <div className="flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  disabled={isCreating}
                  className="rounded-lg border border-gray-300 px-4 py-2.5 text-gray-700 hover:bg-gray-50"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={isCreating}
                  className="rounded-lg bg-blue-600 px-5 py-2.5 font-medium text-white hover:bg-blue-700 disabled:opacity-50"
                >
                  {isCreating ? "Creating..." : "Create Project"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
