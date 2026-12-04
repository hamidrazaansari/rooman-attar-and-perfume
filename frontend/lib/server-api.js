import { cache } from 'react';
import { handle } from './catalog';

export { ApiError } from './catalog';

// Server components read the static demo catalogue (lib/catalog-data.json).
export const serverApi = path => handle(path);

// Deduplicated per request: the layout and the page can both ask for it.
export const getSite = cache(() => handle('/api/site'));
