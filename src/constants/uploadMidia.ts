/** Limite de upload de mídia no CMS (imagens e vídeos). */
export const MIDIA_UPLOAD_MAX_MB = 300;
export const MIDIA_UPLOAD_MAX_BYTES = MIDIA_UPLOAD_MAX_MB * 1024 * 1024;
/** Timeout generoso para vídeos grandes em conexões lentas. */
export const MIDIA_UPLOAD_TIMEOUT_MS = 30 * 60 * 1000;
