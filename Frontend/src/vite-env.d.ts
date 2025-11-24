/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_API_BASE_URL: string;
  readonly VITE_UPLOAD_BASE_URL: string;
  readonly VITE_APP_NAME: string;
  readonly VITE_DEFAULT_LANGUAGE: string;
  readonly VITE_DEFAULT_COUNTRY: string;
  readonly VITE_DEV_MODE: string;
  readonly VITE_LOG_LEVEL: string;
  readonly VITE_ENABLE_ANALYTICS: string;
  readonly VITE_ENABLE_PWA: string;
  readonly VITE_ENABLE_OFFLINE_MODE: string;
  readonly VITE_DEFAULT_CURRENCY: string;
  readonly VITE_DEFAULT_LOCALE: string;
  readonly VITE_SUPPORTED_PROVIDERS: string;
  readonly VITE_API_TIMEOUT: string;
  readonly VITE_MAX_FILE_SIZE: string;
  readonly VITE_MAX_FILES_PER_LISTING: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}