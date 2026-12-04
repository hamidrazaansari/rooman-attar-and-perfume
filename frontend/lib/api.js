import { handle } from './catalog';

// Browser-side calls are answered by the static demo catalogue (no backend).
export const api = (path, options = {}) => handle(path, options);

export const postJson = (path, body, method = 'POST') => api(path, { method, body: JSON.stringify(body ?? {}) });
