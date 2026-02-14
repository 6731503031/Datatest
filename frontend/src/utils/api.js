import { getToken } from './auth';

const API_URL = 'http://localhost:3001/api';

const fetchWithAuth = async (url, options = {}) => {
  const token = getToken();
  
  const response = await fetch(url, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`,
      ...options.headers,
    },
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error || 'Request failed');
  }

  return await response.json();
};

// User APIs
export const getUserScores = async () => {
  return fetchWithAuth(`${API_URL}/user/scores`);
};

export const updateUserScores = async (scores) => {
  return fetchWithAuth(`${API_URL}/user/scores`, {
    method: 'PUT',
    body: JSON.stringify(scores),
  });
};

// Boss APIs
export const getBossDashboard = async () => {
  return fetchWithAuth(`${API_URL}/boss/dashboard`);
};

export const getUsers = async () => {
  return fetchWithAuth(`${API_URL}/boss/users`);
};

export const addUser = async (userData) => {
  return fetchWithAuth(`${API_URL}/boss/users`, {
    method: 'POST',
    body: JSON.stringify(userData),
  });
};

export const updateUser = async (userId, userData) => {
  return fetchWithAuth(`${API_URL}/boss/users/${userId}`, {
    method: 'PUT',
    body: JSON.stringify(userData),
  });
};

export const deleteUser = async (userId) => {
  return fetchWithAuth(`${API_URL}/boss/users/${userId}`, {
    method: 'DELETE',
  });
};

// Standards API
export const getStandards = async () => {
  return fetchWithAuth(`${API_URL}/standards`);
};
