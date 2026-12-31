
import api from "@/lib/api";

export interface DatasetRecord {
  id: number;
  dataset_id: number;
  input: string;
  expected_output: string | null;
  context: string | null;
  created_at: string;
  updated_at: string;
}

export interface DatasetRecordCreate {
  input: string;
  expected_output?: string | null;
  context?: string | null;
}

export interface DatasetRecordUpdate {
  input?: string;
  expected_output?: string | null;
  context?: string | null;
}

export interface DatasetRecordListResponse {
  items: DatasetRecord[];
  total: number;
  page: number;
  limit: number;
  total_pages: number;
}

// Get dataset records
export const getDatasetRecords = async (
  datasetId: number,
  token: string,
  page = 1,
  limit = 10
) => {
  const response = await api.get<DatasetRecordListResponse>(
    `/datasets/${datasetId}/records`,
    {
      params: { page, limit },
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }
  );

  return response.data;
};

// Create dataset record
export const createDatasetRecord = async (
  datasetId: number,
  data: DatasetRecordCreate,
  token: string
) => {
  const response = await api.post<DatasetRecord>(
    `/datasets/${datasetId}/records`,
    data,
    {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }
  );

  return response.data;
};

// Update dataset record
export const updateDatasetRecord = async (
  datasetId: number,
  recordId: number,
  data: DatasetRecordUpdate,
  token: string
) => {
  const response = await api.patch<DatasetRecord>(
    `/datasets/${datasetId}/records/${recordId}`,
    data,
    {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }
  );

  return response.data;
};

// Delete dataset record
export const deleteDatasetRecord = async (
  datasetId: number,
  recordId: number,
  token: string
) => {
  await api.delete(
    `/datasets/${datasetId}/records/${recordId}`,
    {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }
  );
};
