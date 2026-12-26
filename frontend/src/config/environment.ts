export interface Environment {
    apiUrl: string;
    apiTimeout: number;
    appVersion: string;
    environment: 'development' | 'staging' | 'production';
    logLevel: 'debug' | 'info' | 'warn' | 'error';
    maxRetries: number;
    retryDelay: number;
}

const getApiBaseUrl = (): string => {
    if (import.meta.env.VITE_API_URL) {
        return import.meta.env.VITE_API_URL;
    }
    const hostname = window.location.hostname;
    switch (hostname) {
        case '13.201.107.121':
            return 'http://13.201.107.121:8006/api';
        case 'localhost':
        case '127.0.0.1':
        case '::1':
            return 'http://127.0.0.1:8000/api';
        default:
            return 'http://127.0.0.1:8000/api';
    }
};

const environments: { [key: string]: Environment } = {
    development: {
        apiUrl: getApiBaseUrl(),
        apiTimeout: 30000,
        appVersion: import.meta.env.VITE_APP_VERSION || '1.0.0',
        environment: 'development',
        logLevel: 'debug',
        maxRetries: 1,
        retryDelay: 1000
    },
    staging: {
        apiUrl: 'https://staging-api.com/api',
        apiTimeout: 30000,
        appVersion: import.meta.env.VITE_APP_VERSION || '1.0.0',
        environment: 'staging',
        logLevel: 'info',
        maxRetries: 2,
        retryDelay: 2000
    },
    production: {
        apiUrl: getApiBaseUrl(),
        apiTimeout: 30000,
        appVersion: import.meta.env.VITE_APP_VERSION || '1.0.0',
        environment: 'production',
        logLevel: 'error',
        maxRetries: 3,
        retryDelay: 3000
    }
};

const currentEnv = import.meta.env.MODE || 'development';
console.log(import.meta.env.MODE);
export const environment = environments[currentEnv] || environments.development;
