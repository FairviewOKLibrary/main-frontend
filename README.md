# v2.9 — Staff profile URLs, review workflow, centered directory, favicon and clean sign-in

Deploy the complete **v2.9 backend first**, then the matching **v2.9 frontend**. This is based on v2.8 and includes all previous library features. Back up the MySQL database and the backend `/app/cms-data` volume before deploying. Leave `DB_MIGRATE_ON_START=true` to apply the new additive staff migration.

- **Readable profile URLs:** Published staff profiles now use stable names such as `/meet-the-staff/tate-fowble` instead of UUIDs. Existing UUID URLs remain valid and permanently redirect to the name-based profile. Initial slugs are created from existing staff names; duplicates receive numeric suffixes. A Super Admin can edit a URL slug in Admin → Staff profiles. Changing a display name alone will not silently change the URL.
- **Centered Meet the Staff directory:** Responsive cards use centered wrapping, including a final row containing one or two staff members, rather than leaving them stuck to the left.
- **Staff-managed bios:** Every staff member with a linked website account can edit their bio, favorite book, interests, and HTTPS social links in `/account` → **My staff profile**. Staff changes are saved as a **pending submission**, not published immediately. A Super Admin reviews them in Admin → Staff profiles → Edit profile and can **Approve & publish** or **Reject**. The existing public biography stays visible until approval. Profile name, job title, photo, URL, account link and visibility stay admin-managed. The staff member must be linked to an existing website account under Admin → Staff profiles → Edit profile.
- **New Fairview favicon:** `public/favicon.ico`, `public/icon.png` and `public/apple-touch-icon.png` are generated from the library's supplied logo (building portrait in orange circle). The metadata now references `/favicon.ico`, not the old nested `/public/favicon.ico` URL. Browsers may need a hard refresh or cache clearing to pick up the updated tab icon.
- **Cleaner login:** If Apollo SIP2 is not enabled, the `/account` page hides the library-card sign-in section and **does not display** the old 'sign-in will be available' placeholder. Website accounts still work; the actual SIP2 card login appears when it is enabled.

After deploying, test a current staff member's name URL and old UUID URL, sign in as that staff member to submit an edit, and sign in as Super Admin to approve it. Make sure the pending changes aren't public before approval. Verify the centered staff directory on desktop/mobile and the favicon in a private browser window. Run `node --test tests/*.cjs` and `npm run build` in your staging deployment; a full Next.js production build and live MySQL migration have not been run in this authoring environment.

---

# v2.8 — Navigation editor, customizable roles, Apollo SIP2 sign-in and Libki dashboard link

Deploy alongside the **v2.8 backend**, backend first, with `DB_MIGRATE_ON_START=true`. Keep all existing frontend variables, backend MySQL SSL settings and persistent storage. This ZIP contains the full previous v2.7 frontend.

- **Admin → Navigation:** edit the main menu's links and labels, add internal (`/events`) or external HTTPS links, reorder them, hide/show them, choose new-tab behavior and remove menu links without deleting content. The saved menu is visible site-wide on desktop and mobile. A backend outage triggers a fallback to the original menu; a deliberately empty saved menu remains empty.
- **Admin → Roles & permissions:** Super Admins create custom permission sets. Admin → Accounts assigns custom roles to website accounts. Existing staff roles remain; built-in Admins also have `navigation.manage`. Library-card accounts have no CMS grants.
- **Account page:** includes optional Apollo SIP2 patron card + PIN sign-in. It remains disabled until backend SIP2 configuration is enabled and successfully tested. Patron sessions are separate from staff account sessions.
- **Admin → Libki computers:** links to the verified HTTPS staff dashboard if `LIBKI_STAFF_URL` is configured on the backend. This release **does not** directly kick users off Libki from the website. Remote logout must still be performed in Libki until its administrative API and permissions can be safely integrated.
- Existing staff pages, fax number, footer, PDF viewer, OCR toggle, 500 MiB PDF upload and chunked upload implementation remain.

For a published custom page, either enable “Show in public navigation” in Pages (auto-adds it at the end) **or** add its URL in Navigation to control exact position. Avoid adding the same URL under two different labels.

After deployment, verify Admin → Navigation, link persistence after redeploy, mobile navigation, role assignments, `/account` patron sign-in state, and Libki staff URL. `node --test tests/*.cjs` covers dependency-free frontend checks. Real browser behavior, Next.js production build and the external SIP2/Libki integrations were not validated in the authoring environment.

---

# v2.7 — Staff directory, individual profiles, and fax contact (previous release)

Deploy this complete frontend with **backend v2.7**. Deploy the backend first so the new staff API and fields exist before switching the frontend.

- Footer on all public pages shows **Fax: (580) 209-4696** in addition to the existing phone, address, and Google Maps link.
- `/meet-the-staff` now displays only the staff photo, name, and job title in clickable directory cards. Full biographies are shown on `/meet-the-staff/{staff-id}` pages, with optional favorite book, interests, and external social/website links. The existing published staff profiles and photos are retained.
- Admin → Staff profiles now provides compact cards and a popup editor for photos, names, roles, biographies, favorite books, interests, social links, display order, draft/published status, and an optional linked account. Social links accept a short label and HTTPS URL (max 8).
- When an admin links a staff profile to an **existing active website account**, that user can sign in at `/account` and edit their own public biography, favorite book, interests, and social links. The linked staff member cannot modify someone else's profile or change their own name, position, photograph, publication status, or account assignment. These are admin-only fields.
- Draft profiles are never exposed via the public staff directory or profile API. Public staff responses omit linked account IDs.
- The homepage staff widget also links to individual pages instead of displaying full biographies.
- No new frontend dependencies or environment variables. All existing PDF archive improvements, existing CMS content, and design resources are retained.

After deploying, verify `/meet-the-staff`, click an existing staff profile, check fax number in the footer, edit a staff profile from `/admin`, and test sign-in as a linked staff account via `/account`. For production, use `npm ci && npm run build`. A complete build was not possible in the authoring environment because npm package archives were not available offline; the bundled TS/TSX files passed syntax parsing and the dependency-free frontend tests passed.

---

# Upgrade 2.2 — accounts, new logo and digital archive reader

Deploy with the matching `fairview_library_backend_v2_2.zip` (backend first). Preserve the existing server-side `LIBRARY_API_URL`, `LIBRARY_API_KEY`, obituary variables and all existing content. The frontend has no persistent CMS volume; the backend retains `/app/cms-data`.

- New Fairview logo in the shared navigation, responsive sizing.
- `/account`: individual sign-in, password change, sign-out, staff CMS link when permitted. Accounts are created by staff; no public registration or email reset yet.
- `/admin`: username/password login and role-aware navigation. Accounts tab for admins/super admins; archive upload category checkboxes, reusable custom labels and optional year. Existing draft/review/publish process remains.
- `/digital-archive`: collection search with category/year filters and paginated results; matching page links open `/digital-archive/:id` at the exact page. Built-in reader displays Poppler page images, with zoom, page controls, in-document text search, OCR text and downloadable whole/current/selected pages. No external viewer or PDF.js dependency is required. Text is selectable in the OCR text panel, not on the page image itself.

Test in staging: `npm ci`, `npm run build`, `npm run lint`, `node --test tests/*.cjs`; verify all roles, logo on mobile and desktop, OCR upload/publish, old PDF search, page reader and selected-page download. The package registry could not be reached during preparation, so a complete typecheck, build and browser smoke test were not possible. Existing package-lock.json is unchanged; no new frontend npm dependencies were introduced.

---

# Fairview City Library — frontend, Express CMS integration

This is the updated Next.js 16 frontend. Deploy with the separate `fairview_library_backend_v2_2.zip` project. The existing orange theme, obituary links, catalog URL and direct RaceScorer results links are unchanged. Old CMS local storage and authentication have been moved to the backend. Do not deploy this frontend without a reachable backend.

## Configure and run

Node 22. `npm ci`, copy `.env.example` to `.env.local`, configure `LIBRARY_API_URL` (for local use `http://127.0.0.1:3001`) and `LIBRARY_API_KEY` matching the backend. Never use `NEXT_PUBLIC_` for the key. `npm run dev` or `npm run build` and `npm start`. On Coolify, set these as server runtime variables. Keep existing `OBITUARY_API_URL` and `OBITUARY_SITE_URL` if set. The latter is the public obituary frontend origin. The catalog and RaceScorer are external direct links, not proxies.

**Before migrating**: back up your old frontend's existing CMS volume. For legacy JSON data only, follow the optional import instructions in the backend README; do not copy over an active volume. Do not delete or mount over the old data. Rename any existing CMS page with slug `meet-the-staff`, `digital-archive` or `local-information` before migration. The MySQL backend includes an optional legacy import script. Keep the original frontend and volume for rollback. Do not let both services write to the same directory. After testing and final copy, the backend owns storage. The frontend no longer needs a writable CMS volume. Legacy CMS password/session/origin variables now belong on the backend, not the frontend.

## Public and admin pages

- `/admin`: visual page/blog canvas, click or drag blocks from a palette, use a settings inspector, reorder or duplicate blocks, desktop/mobile previews, drafts/publish and image library. Includes formatted text, two columns, galleries, callouts, dividers and library widgets. Staff profiles and PDF archive management tabs added. Edit the homepage using slug `home`. Header/footer/hero image and quick links remain built-in. Not a full visual WYSIWYG builder yet.
- `/meet-the-staff`: published staff bios, roles, images and order.
- `/digital-archive`: keyword search over PDF text/title/description, page snippets, downloadable searchable PDFs. Review recognized PDFs in admin before publication. PDFs private until published; image library uploads are public immediately.
- `/local-information`: NWS forecast and county/point alerts (including tornado alerts), USGS recent earthquakes, official sheriff inmate search link. Refreshes once per minute while open; sources may fail or be stale. Not an emergency notification or seismic prediction system. No mugshot mirror or scraping.
- `/api/library/*`: same-origin read-only API proxy for the new public data; `/api/cms/*` forwards the authenticated admin routes, `/api/media/*` forwards images. Proxy forwards only allowlisted paths. No changes to Cloudflare DNS or catalog hosting required.

## Test in staging

Set backend `CMS_PUBLIC_ORIGIN` to exact staging origin. Test admin sign-in, create/update page and blog, drag reorder, image upload, staff draft/publish, PDF queue/review/publish/search and public local feeds. Check `/api/cms/content` without login returns 401. Check `/api/library/staff` works without login. Verify existing catalog, obituary and race links. For public production set exact canonical HTTPS origin. Keep one backend replica; configure cache bypass for `/admin*`, `/api/cms/*`, `/api/library/*` and dynamic CMS pages. Protect admin paths with Cloudflare Access if desired. No changes needed to catalog or other applications.

The original race-results-link test remains (`node tests/race-results-link.cjs` after npm ci); storage tests now live in the Express backend. TypeScript files were syntax checked, not fully typechecked or browser tested. Package registry DNS was unavailable; run the full Next build in your deployment environment before going live. The previous README is retained as historical reference only; its old CMS storage instructions no longer apply.

## Visual builder 2.1

Use Pages or Blog in `/admin`, then create or open an entry. Add blocks from the palette, select a block to edit its settings, and drag blocks between drop zones or use the arrow buttons. Use Desktop/Mobile and Preview to inspect the content. The canvas is a content-area preview, not a complete website header/footer editor. Live widgets show placeholders in the editor and fetch public data on the published page. Widgets include forecasts, severe weather, earthquakes, staff, archive search, obituary search, race results, news and catalog links. Race results require the existing public RaceScorer endpoint to allow cross-origin GET requests. The main site navigation, hero image and footer remain built-in. Deploy backend 2.2 first; keep the existing MySQL database and backend volume. Run `node --test tests/*.cjs` after installing dependencies.

## Large archive upgrade (2.3)
Default limits: 500 MiB, 50,000 pages. Set PDF_MAX_MB on both services and PDF_MAX_PAGES and PDF_OCR_TIMEOUT_HOURS (default 72) on backend. Uploads stream to disk on the backend; browser upload progress is displayed. Upload from the admin page now uses checksum-verified 10 MiB chunks that individually stay below Cloudflare Free/Pro request limits. A lost connection can be resumed in the same browser tab by choosing the same PDF again. The server assembles the file on persistent storage before OCR. Arbitrary proxy or server disk constraints still apply. No database migration is required. Keep the existing persistent volume. OCR remains a single background job, with text extracted in 500-page batches; very large documents can require substantial RAM, disk and time. A 50,000-page document is not a tested workload. Reader JPEGs are cached under each document's reader-cache-v3 directory and can be removed when idle to reclaim disk. Browser cache lasts five minutes. Reader search returns up to 500 matching pages. Existing documents need no reprocessing. Frontend upload label reflects defaults, not custom environment values.

### v2.4: Per-upload OCR toggle
OCR defaults to on for each upload. Off skips OCRmyPDF, indexes embedded text and permits image-only PDFs. The original PDF is retained and served through a hard link under the existing reader filename. Existing documents are unchanged. Deploy backend first with DB_MIGRATE_ON_START=true to add ocrEnabled.

### v2.5 archive admin
Compact searchable document table, category/status filters, sorting, 20-item pagination, collapsible upload form and modal editing. Uses unchanged v2.4 backend.


### v2.6: Chunked uploads and public contact details

The PDF upload form now sends 10 MiB chunks rather than a single oversized Cloudflare request. Each chunk has a SHA-256 checksum; progress is shown in the PDF archive form. If the connection fails, choose the same file again in the same browser tab to resume completed chunks (the server session lasts 24 hours). Finalization starts the existing OCR pipeline and respects the default-on per-document OCR toggle. Cloudflare Free/Pro's 100 MB per-request restriction should no longer block a 500 MB PDF; confirm that the backend is already upgraded to v2.6 and verify with an approximately 120 MB file in staging.

The site-wide footer displays **Fairview City Library — 115 S. 6th Ave, Fairview, Oklahoma 73737**, linked to Google Maps, and click-to-call **580-227-2190** (`tel:+15802272190`). These appear on all public pages using the common `(main)` layout. No environment variables or database changes are required for contact details.
