/// <reference types="vite/client" />

// Set in the .env.<mode> files at the repository root.
interface ImportMetaEnv {
    readonly VITE_BACKEND_SERVER_IP: string;
    readonly VITE_GOOGLE_API_KEY: string;
}

interface ImportMeta {
    readonly env: ImportMetaEnv;
}
