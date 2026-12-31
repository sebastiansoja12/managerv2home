# managerv2home

Public home page of the Manager system: shipment tracker, news and links to Manager.

```bash
npm install
npm run dev
```

The app runs on http://localhost:3001. It links to Manager on http://localhost:3000 and reads news from the API on
http://localhost:8080. Without the API the page still works; only the news section is hidden.

| Setting | Meaning |
| --- | --- |
| `VITE_MANAGER_URL` | Address of Manager used in links |
| `VITE_API_URL` | Address of the API, `/v1/api` by default |
| `VITE_EMAIL_FUNCTIONS_ENABLED` | Shows "Return" and "Change data", which need working email |

`npm test` runs the tests, `npm run build` writes the site to `dist`.
