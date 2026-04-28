import { getApiUrl } from '../config';

export const apiEnabled = Boolean(import.meta.env.VITE_API_BASE_URL);

const defaultHeaders = {
  'Content-Type': 'application/json',
};

const handleResponse = async (response) => {
  const contentType = response.headers.get('content-type');
  const body = contentType?.includes('application/json') ? await response.json() : null;

  if (!response.ok) {
    const errorMessage = body?.message || body?.error || response.statusText || 'API request failed';
    throw new Error(errorMessage);
  }

  return body;
};

export async function fetchJson(path, options = {}) {
  const url = getApiUrl(path);
  const response = await fetch(url, {
    ...options,
    headers: {
      ...defaultHeaders,
      ...(options.headers || {}),
    },
  });

  return handleResponse(response);
}
