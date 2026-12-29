# Maistro Admin

Source snapshot of [Maistro Admin](https://yesmaistro.com/admin/) from Sites version 291, commit `59e253231e8f5a308ebe2d692134d76edde7e110`.

The browser entry point is `dist/client/admin/index.html`. It loads the Business OS application from `dist/client/demo/`. The presenter console lives in `dist/client/admin/presenter/`. Serve `dist/client` as the web root to preserve the application's absolute paths.

The notes API in `dist/server/index.js` uses the deployment's `BUCKET`, `ASSETS` and `PRESENTER_ACCESS_CODE` bindings. Live notes and secret values belong to the deployment. This directory is a source snapshot; future Sites releases need to be synced separately.


## Local Admin preview

From the repository root, run `python3 -m http.server 8000 --bind 127.0.0.1 --directory maistro-admin/dist/client` and open [Admin](http://127.0.0.1:8000/admin/). On a remote development server, forward port 8000 privately.

The static preview covers the browser UI. Authenticated notes and workforce operations require the Worker and its bindings. The embedded Staff files are under `dist/client/admin/staff/`. The standalone `/staff/` and `/staff/app/` entry pages are outside the Admin snapshot.
