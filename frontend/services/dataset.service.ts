
import api from "@/lib/api";

export interface Dataset {
  id: number;
  project_id: number;
  name: string;
  description: string | null;
  created_at: string;
  updated_at: string;
}

export interface DatasetCreate {
  project_id: number;
  name: string;
  description?: string;
}

export interface DatasetUpdate {
  name?: string;
  description?: string | null;
}

// Get all datasets belonging to the logged-in user
export const getDatasets = async (token: string) => {
  const response = await api.get<Dataset[]>("/datasets/", {
    params: {
      skip: 0,
      limit: 100,
    },
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  return response.data;
};

// Get a specific dataset
export const getDataset = async (id: number, token: string) => {
  const response = await api.get<Dataset>(`/datasets/${id}`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  return response.data;
};

// Create dataset inside a project
export const createDataset = async (
  data: DatasetCreate,
  token: string
) => {
  const response = await api.post<Dataset>("/datasets/", data, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  return response.data;
};

// Update dataset
export const updateDataset = async (
  id: number,
  data: DatasetUpdate,
  token: string
) => {
  const response = await api.patch<Dataset>(`/datasets/${id}`, data, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  return response.data;
};

// Delete dataset
export const deleteDataset = async (id: number, token: string) => {
  await api.delete(`/datasets/${id}`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
};
