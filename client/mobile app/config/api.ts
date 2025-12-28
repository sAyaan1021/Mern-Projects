// API Configuration
export const API_CONFIG = {
  BASE_URL: 'https://multistratified-puppyishly-latrina.ngrok-free.dev',
  API_VERSION: '/api/v1',
  TIMEOUT: 10000,
};

export const getApiUrl = (endpoint: string): string => {
  return `${API_CONFIG.BASE_URL}${API_CONFIG.API_VERSION}${endpoint}`;
};

