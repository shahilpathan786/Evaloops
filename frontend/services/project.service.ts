
import api from "@/lib/api";

export interface Project {
  id: number;
  user_id: number;
  name: string;
  description: string | null;
  created_at: string;
  updated_at: string;
}

export interface ProjectCreate {
  name: string;
  description?: string;
}

export interface ProjectUpdate {
  name?: string;
  description?: string | null;
}

// Get all projects
export const getProjects = async (token: string) => {
  const response = await api.get<Project[]>("/projects", {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  return response.data;
};

// Get project by ID
export const getProject = async (id: number, token: string) => {
  const response = await api.get<Project>(`/projects/${id}`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  return response.data;
};

// Create project
export const createProject = async (
  data: ProjectCreate,
  token: string
) => {
  const response = await api.post<Project>("/projects", data, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  return response.data;
};

// Update project
export const updateProject = async (
  id: number,
  data: ProjectUpdate,
  token: string
) => {
  const response = await api.patch<Project>(
    `/projects/${id}`,
    data,
    {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }
  );

  return response.data;
};

// Delete project
export const deleteProject = async (id: number, token: string) => {
  await api.delete(`/projects/${id}`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
};
