# managerv2home

Public home page of the Manager system: shipment tracking, returns, change of shipment data, news and login links.

```bash
npm install
npm run dev
```

The app runs on http://localhost:3001. It links to Manager on http://localhost:3000 and sends `/v1/api`
requests to http://localhost:8080. Without the API the home page still opens, but tracking, returns and data changes show
an error. Hosting must serve `index.html` for unknown paths and pass `/v1/api` to the API on the same domain.

| Setting | Meaning |
| --- | --- |
| `VITE_MANAGER_URL` | Address of Manager used in links |
| `VITE_CLIENT_MANAGER_URL` | Address of Client Manager; while empty, its login is shown as coming soon |
| `VITE_API_URL` | Address of the API, `/v1/api` by default |
| `VITE_EMAIL_FUNCTIONS_ENABLED` | Shows "Return" and "Change data", which need working email |

`npm test` runs the tests, `npm run build` writes the site to `dist`.
