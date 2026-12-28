# Maistro Admin

Source snapshot of [Maistro Admin](https://yesmaistro.com/admin/) from Sites version 262, commit `705a34980324dae600ef0ff8148ca2ff68144aea`.

The browser entry point is `dist/client/admin/index.html`. It loads the Business OS application from `dist/client/demo/`. The presenter console lives in `dist/client/admin/presenter/`. Serve `dist/client` as the web root to preserve the application's absolute paths.

The notes API in `dist/server/index.js` uses the deployment's `BUCKET`, `ASSETS` and `PRESENTER_ACCESS_CODE` bindings. Live notes and secret values belong to the deployment. This directory is a source snapshot; future Sites releases need to be synced separately.


## Maistro Staff

[Maistro Admin](https://yesmaistro.com/admin/) and [Maistro Staff](https://yesmaistro.com/staff/app/?login=1) share the same live deployment and venue API. This public directory remains a historical snapshot. The workflow below links it to the current project without publishing the latest implementation or live records.

Use [Staff login](https://yesmaistro.com/staff/app/?login=1) for a venue and [Staff preview](https://yesmaistro.com/staff/) for practice. In Admin open the roster, select **Staff mobile**, unlock administration, share the roster week and issue a staff key. Access to stock depends on the published role.

From Stock, open the bottle scanner and go to Stocktake. Review and confirm the complete list. In Staff mobile select **Refresh counts** to view the result under **Bottle stocktakes**. Submissions are snapshots for review only. Clear the device list before the next count. Practice submissions stay local.

### Updating this copy

In a **private working copy** of this directory with Node 22 or later, use an authorised checkout of the site. Review the allowlist if the app gains new assets. The script replaces the Staff files, the crew API and the Staff redirect in this copy. Keep the output private unless it has been approved for publication.

```sh
node scripts/sync-staff.mjs /path/to/checked-out-site
for test in scripts/test-staff*.cjs; do node "$test" || exit 1; done
git diff --stat
```

The live app requires the same origin for Admin, Staff and their worker. Merging this snapshot does not deploy the site. Keep credentials and venue records in the deployment.
