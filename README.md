# ROOMAN PERFUMES

A responsive demo storefront for Rooman Perfumes, built with Next.js (App Router, React) in `frontend/`.

There is no backend. Products, categories, store details and the sample reviews come from
[`frontend/lib/catalog-data.json`](frontend/lib/catalog-data.json), served by `frontend/lib/catalog.js`.
Cart and wishlist are saved in the visitor's browser. Checkout is not available: the bag shows a
"demo store" message instead.

## Run locally

Use Node.js 20.9 or later.

```text
npm run setup   # installs frontend dependencies
npm run dev     # http://localhost:3000
```

## Edit the catalogue

- Products, prices, categories, store details: `frontend/lib/catalog-data.json`.
- Product photos: `frontend/public/media/products/` (referenced as `/media/products/<file>`).
- Banners: `frontend/public/banners/`. Story photo: `frontend/public/story/`.

The reviews in `catalog-data.json` are sample data for the demo, not real customer reviews.
Remove them (set `"reviews": {}`) before the store is used by real customers.

## Deploy on Vercel

1. Push this repository to GitHub.
2. In Vercel, import the repository and set **Root Directory** to `frontend`.
3. Deploy. No environment variables are required. Optionally set `ROOMAN_BASE_URL` to your custom domain.
