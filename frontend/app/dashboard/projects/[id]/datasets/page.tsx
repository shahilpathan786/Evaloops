
"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Database, Plus, X } from "lucide-react";
import { ArrowRight } from "lucide-react";


import { useAuthStore } from "@/store/auth.store";
import {
  getDatasets,
  createDataset,
  type Dataset,
} from "@/services/dataset.service";

export default function DatasetsPage() {
  const params = useParams();
  const projectId = Number(params.id);

  const token = useAuthStore((state) => state.token);

  const [datasets, setDatasets] = useState<Dataset[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [showCreateModal, setShowCreateModal] = useState(false);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");

  const [isCreating, setIsCreating] = useState(false);
  const [createError, setCreateError] = useState("");
  const [showAddModal, setShowAddModal] = useState(false);
  const [input, setInput] = useState("");
  const [expectedOutput, setExpectedOutput] = useState("");
  const [context, setContext] = useState("");


  const fetchDatasets = async () => {
    if (!token) {
      setError("Please login again to continue.");
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      setError("");

      const data = await getDatasets(token);

      setDatasets(
        data.filter((dataset) => dataset.project_id === projectId)
      );
    } catch (err) {
      console.error("Failed to fetch datasets:", err);
      setError("Unable to load datasets. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!Number.isInteger(projectId) || projectId <= 0) {
      setError("Invalid project ID.");
      setLoading(false);
      return;
    }

    fetchDatasets();
  }, [projectId, token]);

  const handleCreateDataset = async (
    e: React.FormEvent<HTMLFormElement>
  ) => {
    e.preventDefault();
    setCreateError("");

    if (!token) {
      setCreateError("Please login again to continue.");
      return;
    }

    if (!name.trim()) {
      setCreateError("Dataset name is required.");
      return;
    }

    setIsCreating(true);

    try {
      await createDataset(
        {
          project_id: projectId,
          name: name.trim(),
          description: description.trim() || undefined,
        },
        token
      );

      setName("");
      setDescription("");
      setShowCreateModal(false);

      await fetchDatasets();
    } catch (err: any) {
      console.error("Failed to create dataset:", err);

      setCreateError(
        err.response?.data?.detail ||
        "Unable to create dataset. Please try again."
      );
    } finally {
      setIsCreating(false);
    }
  };

  return (
    <div className="mx-auto max-w-5xl space-y-8">

      <Link
        href={`/dashboard/projects/${projectId}`}
        className="inline-flex items-center gap-2 text-sm text-gray-500 hover:text-blue-600"
      >
        <ArrowLeft size={17} />
        Back to Project
      </Link>

      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">
            Datasets
          </h1>
          <p className="mt-2 text-gray-500">
            Manage your project's evaluation datasets.
          </p>
        </div>

        <button
          onClick={() => {
            setCreateError("");
            setShowCreateModal(true);
          }}
          className="flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-blue-700"
        >
          <Plus size={18} />
          Create Dataset
        </button>
      </div>

      {loading ? (
        <div className="py-16 text-center text-gray-500">
          Loading datasets...
        </div>
      ) : error ? (
        <p className="rounded-lg border border-red-200 bg-red-50 p-4 text-red-600">
          {error}
        </p>
      ) : datasets.length === 0 ? (
        <div className="rounded-xl border border-dashed border-gray-300 bg-white py-16 text-center">
          <Database size={40} className="mx-auto text-gray-400" />

          <h2 className="mt-4 text-lg font-semibold text-gray-800">
            No datasets yet
          </h2>

          <p className="mt-2 text-sm text-gray-500">
            Create your first dataset to get started.
          </p>
        </div>
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {datasets.map((dataset) => (
            <Link
              key={dataset.id}
              href={`/dashboard/projects/${projectId}/datasets/${dataset.id}`}
              className="block rounded-xl border border-gray-200 bg-white p-5 transition hover:border-blue-400 hover:shadow-md"
            >
              <div className="flex items-center gap-3">
                <div className="rounded-lg bg-blue-50 p-3">
                  <Database size={22} className="text-blue-600" />
                </div>

                <h2 className="font-semibold text-gray-900">
                  {dataset.name}
                </h2>
              </div>

              <p className="mt-3 text-sm text-gray-500">
                {dataset.description || "No description provided."}
              </p>

              <p className="mt-4 text-xs text-gray-400">
                Dataset #{dataset.id}
              </p>
            </Link>
          ))}
        </div>
      )}

      {showCreateModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-4">
          <div className="w-full max-w-lg rounded-xl bg-white p-6 shadow-xl">

            <div className="mb-6 flex items-center justify-between">
              <h2 className="text-xl font-bold text-gray-900">
                Create Dataset
              </h2>

              <button
                onClick={() => setShowCreateModal(false)}
                disabled={isCreating}
                className="rounded-lg p-2 text-gray-500 hover:bg-gray-100"
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleCreateDataset} className="space-y-5">

              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700">
                  Dataset Name
                </label>

                <input
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Customer Support Evaluation"
                  maxLength={150}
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
                  placeholder="Describe what this dataset contains..."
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
                  onClick={() => setShowCreateModal(false)}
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
                  {isCreating ? "Creating..." : "Create Dataset"}
                </button>
              </div>

            </form>
          </div>
        </div>
      )}

    </div>
  );
}
