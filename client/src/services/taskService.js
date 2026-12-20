import { API_BASE_URL } from './apiConfig.js';

async function request(path, options = {}) {
  if (!API_BASE_URL) {
    throw new Error('VITE_API_URL is not configured. Add it to the client .env file.');
  }

  let response;
  try {
    response = await fetch(`${API_BASE_URL.replace(/\/+$/, '')}${path}`, {
      ...options,
      headers: {
        ...(options.body ? { 'Content-Type': 'application/json' } : {}),
        ...options.headers,
      },
    });
  } catch (error) {
    if (error.name === 'AbortError') throw error;
    throw new Error('Could not reach the TaskFlow API. Check that the backend is running.');
  }

  let result;
  try {
    result = await response.json();
  } catch {
    throw new Error('The server returned an invalid response.');
  }

  if (!response.ok || !result.success) {
    const validationMessage = result.errors?.map((item) => item.message).join(' ');
    throw new Error(validationMessage || result.message || 'The request could not be completed.');
  }

  return result.data;
}

export function getTasks({ search, status, priority, signal }) {
  const query = new URLSearchParams();
  if (search.trim()) query.set('search', search.trim());
  if (status !== 'All') query.set('status', status);
  if (priority !== 'All') query.set('priority', priority);

  const queryString = query.toString();
  return request(`/tasks${queryString ? `?${queryString}` : ''}`, { signal });
}

export function createTask(task) {
  return request('/tasks', {
    method: 'POST',
    body: JSON.stringify(task),
  });
}

export function updateTask(id, task) {
  return request(`/tasks/${encodeURIComponent(id)}`, {
    method: 'PUT',
    body: JSON.stringify(task),
  });
}

export function deleteTask(id) {
  return request(`/tasks/${encodeURIComponent(id)}`, { method: 'DELETE' });
}
