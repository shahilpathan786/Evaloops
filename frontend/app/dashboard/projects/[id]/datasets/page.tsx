
"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import {
  ArrowLeft,
  Database,
  FileText,
  Plus,
} from "lucide-react";

import { useAuthStore } from "@/store/auth.store";
import {
  getDatasets,
  type Dataset,
} from "@/services/dataset.service";

export default function DatasetsPage() {
  const params = useParams();
  const projectId = Number(params.id);
  const token = useAuthStore((state) => state.token);

  const [datasets, setDatasets] = useState<Dataset[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;

    const fetchDatasets = async () => {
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
        const data = await getDatasets(token);

        if (!cancelled) {
          const projectDatasets = data.filter(
            (dataset) => dataset.project_id === projectId
          );

          setDatasets(projectDatasets);
        }
      } catch (err) {
        console.error("Failed to fetch datasets:", err);

        if (!cancelled) {
          setError("Unable to load datasets. Please try again.");
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    fetchDatasets();

    return () => {
      cancelled = true;
    };
  }, [projectId, token]);

  return (
    <div className="space-y-8">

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
            Manage datasets for this evaluation project.
          </p>
        </div>

        <button
          disabled
          title="Dataset creation is our next task"
          className="flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-white opacity-60"
        >
          <Plus size={18} />
          Create Dataset
        </button>
      </div>

      {loading && (
        <div className="py-16 text-center text-gray-500">
          Loading datasets...
        </div>
      )}

      {!loading && error && (
        <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-red-600">
          {error}
        </div>
      )}

      {!loading && !error && datasets.length === 0 && (
        <div className="rounded-xl border border-dashed border-gray-300 bg-white py-16 text-center">
          <Database
            size={42}
            className="mx-auto text-gray-400"
          />

          <h2 className="mt-4 text-xl font-semibold text-gray-800">
            No datasets yet
          </h2>

          <p className="mt-2 text-gray-500">
            Create a dataset to start evaluating your models.
          </p>
        </div>
      )}

      {!loading && !error && datasets.length > 0 && (
        <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {datasets.map((dataset) => (
            <div
              key={dataset.id}
              className="rounded-xl border border-gray-200 bg-white p-6 transition hover:shadow-md"
            >
              <div className="flex items-start justify-between">
                <div className="rounded-lg bg-blue-50 p-3">
                  <Database
                    size={22}
                    className="text-blue-600"
                  />
                </div>

                <span className="text-xs text-gray-400">
                  #{dataset.id}
                </span>
              </div>

              <h2 className="mt-5 text-xl font-semibold text-gray-900">
                {dataset.name}
              </h2>

              <p className="mt-2 min-h-12 text-sm text-gray-500">
                {dataset.description || "No description provided."}
              </p>

              <div className="mt-5 flex items-center gap-2 border-t pt-4 text-xs text-gray-400">
                <FileText size={14} />
                Created{" "}
                {new Date(dataset.created_at).toLocaleDateString()}
              </div>
            </div>
          ))}
        </div>
      )}

    </div>
  );
}
