const BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000/api';

let tokenStore: string | null = null;

export const setAuthToken = (token: string | null) => {
  tokenStore = token;
};

export async function apiCall(endpoint: string, method: 'GET' | 'POST' | 'PUT' | 'DELETE' = 'GET', body: any = null, isMultipart = false) {
  const url = `${BASE_URL}${endpoint}`;
  
  const headers: HeadersInit = {};
  
  // Set Auth Token
  const activeToken = tokenStore || localStorage.getItem('token');
  if (activeToken) {
    headers['Authorization'] = `Bearer ${activeToken}`;
  }
  
  const options: RequestInit = {
    method,
    headers,
  };
  
  if (body) {
    if (isMultipart) {
      // Fetch automagically sets boundaries if no content type is specified for FormData
      options.body = body;
    } else {
      headers['Content-Type'] = 'application/json';
      options.body = JSON.stringify(body);
    }
  }

  try {
    const response = await fetch(url, options);
    
    // Check for empty success content
    if (response.status === 204) {
      return null;
    }
    
    // Check for direct PDF stream or other blob files
    const contentType = response.headers.get('content-type');
    if (contentType && contentType.includes('application/pdf')) {
      return await response.blob();
    }
    
    const data = await response.json();
    
    if (!response.ok) {
      const errorMessage = data.detail || `HTTP Error ${response.status}: ${response.statusText}`;
      throw new Error(errorMessage);
    }
    
    return data;
  } catch (error: any) {
    console.error(`API Call failed: [${method}] ${endpoint}`, error);
    throw error;
  }
}

export const getImageUrl = (filename: string): string => {
  return `http://localhost:8000/static/uploads/${filename}`;
};
