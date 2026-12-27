# FZ Price Checker

A mobile-first barcode price checker for a shop counter.

## Features
- Continuous camera barcode scanning (EAN/UPC, Code 128/39, ITF and QR where supported by the browser scanner).
- Looks up barcode, product name and sale price.
- Displays each result for **5 seconds**, then automatically returns to scanning.
- Manual barcode entry when the camera cannot read a label.
- Keeps the latest 15 scans in local browser history.
- Batch-wise expiry tracking with quantity per batch, expiry status, and an Admin overview for expired / expiring-soon stock.
- Shows all recorded expiry batches when the product barcode is scanned.
- Prevents assigning the same normalized barcode to multiple products; CSV import checks conflicts too.
- Admin page to add, edit, delete, search and bulk import/export products as CSV.
- AED price display; no product photos.

## Run
Open `index.html` through GitHub Pages or another HTTPS static host. On iPhone, open in Safari, tap **Start Camera**, and allow camera access. Keep the page open and screen awake while scanning.

## CSV format
`barcode,name,price`

Example:
```csv
barcode,name,price
6291000000000,Mineral Water 500ml,2.50
```

## Current prototype limitation
This first version stores product data in the browser's localStorage. It is available only in the same browser on the same device; it does not synchronize across customer phones. The Admin page is not password-protected. A shared shop-wide product database and properly secured admin login require a backend (for example Supabase) before production use.
