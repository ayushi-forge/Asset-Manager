## Packages
papaparse | For parsing user-uploaded CSV files on the frontend before sending JSON to the backend
@types/papaparse | TypeScript definitions for papaparse
recharts | Data visualization and industrial dashboard charts
lucide-react | Already in stack, but ensuring it's available for industrial icons

## Notes
- `POST /api/upload_batch` expects an array of JSON objects, so the frontend will parse CSV files to JSON using papaparse before sending.
- Using Recharts to build the dashboard's industrial tracking graphs.
- Custom fonts (Space Grotesk for display, Inter for body) will be imported via Google Fonts in index.css.
