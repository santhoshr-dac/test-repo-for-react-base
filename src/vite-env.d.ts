/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_DEMO_MODE: string
  readonly VITE_API_BASE_URL: string
  readonly VITE_PERSE_API_BASE_URL: string
  readonly VITE_PERSE_API_KEY: string
  readonly VITE_LOGO_URL: string
  readonly VITE_MAPBOX_ACCESS_TOKEN: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}
