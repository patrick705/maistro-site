# Maistro Admin

Source snapshot of [Maistro Admin](https://yesmaistro.com/admin/) from Sites version 248, commit `fa0a1321e3567ef17a7e626f1edecaa62f8647e1`.

The browser entry point is `dist/client/admin/index.html`. It loads the Business OS application from `dist/client/demo/`. The presenter console lives in `dist/client/admin/presenter/`. Serve `dist/client` as the web root to preserve the application's absolute paths.

The notes API in `dist/server/index.js` uses the deployment's `BUCKET`, `ASSETS` and `PRESENTER_ACCESS_CODE` bindings. Live notes and secret values belong to the deployment. This directory is a source snapshot; future Sites releases need to be synced separately.
