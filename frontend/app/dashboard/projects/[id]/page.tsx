
"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";

import {
  ArrowLeft,
  FolderKanban,
  Pencil,
  Save,
  X,
  Trash2,
  Database,
} from "lucide-react";

import { useAuthStore } from "@/store/auth.store";

import {
  getProject,
  updateProject,
  deleteProject,
  type Project,
} from "@/services/project.service";

export default function ProjectDetailsPage() {
  const params = useParams();
  const router = useRouter();

  const projectId = Number(params.id);
  const token = useAuthStore((state) => state.token);

  const [project, setProject] = useState<Project | null>(null);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [isEditing, setIsEditing] = useState(false);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");

  const [isSaving, setIsSaving] = useState(false);
  const [saveError, setSaveError] = useState("");

  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState("");

  // Fetch project
  useEffect(() => {
    let cancelled = false;

    const fetchProject = async () => {
      setLoading(true);
      setError("");

      if (!token) {
        setError("Please login again to continue.");
        setLoading(false);
        return;
      }

      if (!Number.isInteger(projectId) || projectId <= 0) {
        setError("Invalid project ID.");
        setLoading(false);
        return;
      }

      try {
        const data = await getProject(projectId, token);

        if (!cancelled) {
          setProject(data);
          setName(data.name);
          setDescription(data.description || "");
        }
      } catch (err) {
        console.error("Failed to fetch project:", err);

        if (!cancelled) {
          setError("Unable to load project. Please try again.");
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    fetchProject();

    return () => {
      cancelled = true;
    };
  }, [projectId, token]);

  // Update project
  const handleSave = async (
    e: React.FormEvent<HTMLFormElement>
  ) => {
    e.preventDefault();
    setSaveError("");

    if (!token || !project) {
      setSaveError("Please login again to continue.");
      return;
    }

    if (!name.trim()) {
      setSaveError("Project name is required.");
      return;
    }

    setIsSaving(true);

    try {
      const updatedProject = await updateProject(
        project.id,
        {
          name: name.trim(),
          description: description.trim() || null,
        },
        token
      );

      setProject(updatedProject);
      setName(updatedProject.name);
      setDescription(updatedProject.description || "");
      setIsEditing(false);
    } catch (err: any) {
      console.error("Failed to update project:", err);

      setSaveError(
        err.response?.data?.detail ||
        "Unable to update project. Please try again."
      );
    } finally {
      setIsSaving(false);
    }
  };

  // Delete project
  const handleDeleteProject = async () => {
    if (!token || !project) {
      setDeleteError("Please login again to continue.");
      return;
    }

    setIsDeleting(true);
    setDeleteError("");

    try {
      await deleteProject(project.id, token);

      setShowDeleteConfirm(false);
      router.replace("/dashboard/projects");
    } catch (err: any) {
      console.error("Failed to delete project:", err);

      setDeleteError(
        err.response?.data?.detail ||
        "Unable to delete project. Please try again."
      );

      setIsDeleting(false);
    }
  };

  // Loading state
  if (loading) {
    return (
      <div className="py-16 text-center text-gray-500">
        Loading project...
      </div>
    );
  }

  // Error state
  if (error || !project) {
    return (
      <div className="space-y-4">
        <p className="rounded-lg border border-red-200 bg-red-50 p-4 text-red-600">
          {error || "Project not found."}
        </p>

        <Link
          href="/dashboard/projects"
          className="inline-flex items-center gap-2 text-blue-600 hover:underline"
        >
          <ArrowLeft size={17} />
          Back to Projects
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-4xl space-y-8">

      {/* Back button */}
      <Link
        href="/dashboard/projects"
        className="inline-flex items-center gap-2 text-sm text-gray-500 hover:text-blue-600"
      >
        <ArrowLeft size={17} />
        Back to Projects
      </Link>

      {/* Project header */}
      <div className="flex flex-wrap items-start justify-between gap-4">

        <div className="flex items-center gap-4">
          <div className="rounded-xl bg-blue-50 p-4">
            <FolderKanban
              size={30}
              className="text-blue-600"
            />
          </div>

          <div>
            <h1 className="text-3xl font-bold text-gray-900">
              {project.name}
            </h1>

            <p className="mt-1 text-sm text-gray-500">
              Project #{project.id}
            </p>
          </div>
        </div>

        {!isEditing && (
          <div className="flex flex-wrap items-center gap-3">

            <Link
              href={`/dashboard/projects/${project.id}/datasets`}
              className="flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
            >
              <Database size={16} />
              Manage Datasets
            </Link>

            <button
              onClick={() => {
                setDeleteError("");
                setShowDeleteConfirm(true);
              }}
              className="flex items-center gap-2 rounded-lg border border-red-200 px-4 py-2 text-sm font-medium text-red-600 hover:bg-red-50"
            >
              <Trash2 size={16} />
              Delete
            </button>

            <button
              onClick={() => {
                setName(project.name);
                setDescription(project.description || "");
                setSaveError("");
                setIsEditing(true);
              }}
              className="flex items-center gap-2 rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
            >
              <Pencil size={16} />
              Edit Project
            </button>

          </div>
        )}
      </div>

      {/* Project details / edit form */}
      <div className="rounded-xl border border-gray-200 bg-white p-6">

        {isEditing ? (
          <form
            onSubmit={handleSave}
            className="space-y-5"
          >

            <h2 className="text-xl font-semibold text-gray-900">
              Edit Project
            </h2>

            <div>
              <label className="mb-2 block text-sm font-medium text-gray-700">
                Project Name
              </label>

              <input
                value={name}
                onChange={(e) => setName(e.target.value)}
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
                rows={5}
                className="w-full resize-none rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-blue-500"
              />
            </div>

            {saveError && (
              <p className="text-sm text-red-600">
                {saveError}
              </p>
            )}

            <div className="flex justify-end gap-3">

              <button
                type="button"
                onClick={() => {
                  setIsEditing(false);
                  setName(project.name);
                  setDescription(project.description || "");
                  setSaveError("");
                }}
                disabled={isSaving}
                className="flex items-center gap-2 rounded-lg border px-4 py-2.5 text-gray-700 hover:bg-gray-50"
              >
                <X size={16} />
                Cancel
              </button>

              <button
                type="submit"
                disabled={isSaving}
                className="flex items-center gap-2 rounded-lg bg-blue-600 px-5 py-2.5 text-white hover:bg-blue-700 disabled:opacity-50"
              >
                <Save size={16} />
                {isSaving ? "Saving..." : "Save Changes"}
              </button>

            </div>

          </form>
        ) : (
          <div className="space-y-6">

            <div>
              <h2 className="text-sm font-medium text-gray-500">
                Description
              </h2>

              <p className="mt-2 whitespace-pre-wrap text-gray-800">
                {project.description || "No description provided."}
              </p>
            </div>

            <div className="border-t pt-5">
              <h2 className="text-sm font-medium text-gray-500">
                Created On
              </h2>

              <p className="mt-2 text-gray-800">
                {new Date(project.created_at).toLocaleString()}
              </p>
            </div>

            <div className="border-t pt-5">
              <h2 className="text-sm font-medium text-gray-500">
                Last Updated
              </h2>

              <p className="mt-2 text-gray-800">
                {new Date(project.updated_at).toLocaleString()}
              </p>
            </div>

          </div>
        )}

      </div>

      {/* Delete confirmation modal */}
      {showDeleteConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 px-4">

          <div className="w-full max-w-md rounded-xl bg-white p-6 shadow-xl">

            <div className="flex items-center justify-between">
              <h2 className="text-xl font-bold text-gray-900">
                Delete Project
              </h2>

              <button
                onClick={() => setShowDeleteConfirm(false)}
                disabled={isDeleting}
                className="rounded-lg p-2 text-gray-500 hover:bg-gray-100"
              >
                <X size={20} />
              </button>
            </div>

            <p className="mt-4 text-sm text-gray-600">
              Are you sure you want to delete{" "}
              <strong>{project.name}</strong>? This action cannot be undone.
            </p>

            {deleteError && (
              <p className="mt-4 rounded-lg bg-red-50 p-3 text-sm text-red-600">
                {deleteError}
              </p>
            )}

            <div className="mt-6 flex justify-end gap-3">

              <button
                onClick={() => setShowDeleteConfirm(false)}
                disabled={isDeleting}
                className="rounded-lg border border-gray-300 px-4 py-2 text-sm text-gray-700 hover:bg-gray-50"
              >
                Cancel
              </button>

              <button
                onClick={handleDeleteProject}
                disabled={isDeleting}
                className="rounded-lg bg-red-600 px-4 py-2 text-sm font-medium text-white hover:bg-red-700 disabled:opacity-50"
              >
                {isDeleting ? "Deleting..." : "Yes, Delete"}
              </button>

            </div>

          </div>
        </div>
      )}

    </div>
  );
}
