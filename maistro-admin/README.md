# Maistro Admin

Source snapshot of [Maistro Admin](https://yesmaistro.com/admin/) from Sites version 258, commit `c99965bfb5bb86a910da7c845fb7539435397064`.

The browser entry point is `dist/client/admin/index.html`. It loads the Business OS application from `dist/client/demo/`. The presenter console lives in `dist/client/admin/presenter/`. Serve `dist/client` as the web root to preserve the application's absolute paths.

The notes API in `dist/server/index.js` uses the deployment's `BUCKET`, `ASSETS` and `PRESENTER_ACCESS_CODE` bindings. Live notes and secret values belong to the deployment. This directory is a source snapshot; future Sites releases need to be synced separately.
