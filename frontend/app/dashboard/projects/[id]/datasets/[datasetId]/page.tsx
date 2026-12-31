
"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Database } from "lucide-react";

import { useAuthStore } from "@/store/auth.store";
import { getDataset, type Dataset } from "@/services/dataset.service";
import {
  getDatasetRecords,
  type DatasetRecord,
} from "@/services/dataset-record.service";

export default function DatasetDetailPage() {
  const params = useParams();
  const projectId = Number(params.id);
  const datasetId = Number(params.datasetId);

  const token = useAuthStore((state) => state.token);

  const [dataset, setDataset] = useState<Dataset | null>(null);
  const [records, setRecords] = useState<DatasetRecord[]>([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalRecords, setTotalRecords] = useState(0);

  useEffect(() => {
    if (!token) {
      setError("Please login again to continue.");
      setLoading(false);
      return;
    }

    if (
      !Number.isInteger(projectId) ||
      projectId <= 0 ||
      !Number.isInteger(datasetId) ||
      datasetId <= 0
    ) {
      setError("Invalid project or dataset ID.");
      setLoading(false);
      return;
    }

    const fetchData = async () => {
      try {
        setLoading(true);
        setError("");

        const [datasetData, recordsData] = await Promise.all([
          getDataset(datasetId, token),
          getDatasetRecords(datasetId, token, page, 10),
        ]);

        if (datasetData.project_id !== projectId) {
          throw new Error("Dataset does not belong to this project.");
        }

        setDataset(datasetData);
        setRecords(recordsData.items);
        setTotalPages(recordsData.total_pages);
        setTotalRecords(recordsData.total);
      } catch (err) {
        console.error("Failed to fetch dataset:", err);
        setError("Unable to load dataset. Please try again.");
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [token, projectId, datasetId, page]);

  if (loading) {
    return (
      <div className="py-16 text-center text-gray-500">
        Loading dataset...
      </div>
    );
  }

  if (error) {
    return (
      <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-red-600">
        {error}
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl space-y-8">

      <Link
        href={`/dashboard/projects/${projectId}/datasets`}
        className="inline-flex items-center gap-2 text-sm text-gray-500 hover:text-blue-600"
      >
        <ArrowLeft size={17} />
        Back to Datasets
      </Link>

      <div className="flex items-start justify-between">
        <div>
          <div className="flex items-center gap-3">
            <div className="rounded-lg bg-blue-50 p-3">
              <Database className="text-blue-600" size={24} />
            </div>

            <div>
              <h1 className="text-3xl font-bold text-gray-900">
                {dataset?.name}
              </h1>

              <p className="mt-1 text-sm text-gray-500">
                Dataset #{dataset?.id}
              </p>
            </div>
          </div>

          <p className="mt-4 text-gray-500">
            {dataset?.description || "No description provided."}
          </p>
        </div>
      </div>

      <div className="rounded-xl border border-gray-200 bg-white p-5">
        <h2 className="text-lg font-semibold text-gray-900">
          Dataset Records
        </h2>

        <p className="mt-1 text-sm text-gray-500">
          {totalRecords} records in this dataset
        </p>
      </div>

      {records.length === 0 ? (
        <div className="rounded-xl border border-dashed border-gray-300 bg-white py-16 text-center">
          <Database size={40} className="mx-auto text-gray-400" />

          <h3 className="mt-4 font-semibold text-gray-800">
            No records yet
          </h3>

          <p className="mt-2 text-sm text-gray-500">
            Add records to start evaluating your models.
          </p>
        </div>
      ) : (
        <div className="overflow-hidden rounded-xl border border-gray-200 bg-white">

          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-gray-50 text-gray-600">
                <tr>
                  <th className="px-5 py-4">ID</th>
                  <th className="px-5 py-4">Input</th>
                  <th className="px-5 py-4">Expected Output</th>
                  <th className="px-5 py-4">Context</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-gray-100">
                {records.map((record) => (
                  <tr key={record.id} className="hover:bg-gray-50">
                    <td className="px-5 py-4 text-gray-500">
                      {record.id}
                    </td>

                    <td className="max-w-xs whitespace-pre-wrap px-5 py-4 text-gray-800">
                      {record.input}
                    </td>

                    <td className="max-w-xs whitespace-pre-wrap px-5 py-4 text-gray-600">
                      {record.expected_output || "—"}
                    </td>

                    <td className="max-w-xs whitespace-pre-wrap px-5 py-4 text-gray-600">
                      {record.context || "—"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="flex items-center justify-between border-t border-gray-200 px-5 py-4">
            <p className="text-sm text-gray-500">
              Page {page} of {totalPages}
            </p>

            <div className="flex gap-2">
              <button
                onClick={() => setPage((prev) => prev - 1)}
                disabled={page <= 1}
                className="rounded-lg border px-4 py-2 text-sm disabled:cursor-not-allowed disabled:opacity-40"
              >
                Previous
              </button>

              <button
                onClick={() => setPage((prev) => prev + 1)}
                disabled={page >= totalPages}
                className="rounded-lg border px-4 py-2 text-sm disabled:cursor-not-allowed disabled:opacity-40"
              >
                Next
              </button>
            </div>
          </div>

        </div>
      )}

    </div>
  );
}
