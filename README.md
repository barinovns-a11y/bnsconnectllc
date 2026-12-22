# BNS Connect LLC website

Static site for https://www.bnsconnectllc.com/. Vercel builds it with `node build/build.mjs`. No npm packages.

| Path | What it holds |
|---|---|
| `content/*.json` | Projects, brands, page photos, contact links. Edited at `/admin/` |
| `build/services.mjs` | Text of the six service pages |
| `build/render.mjs` | Page templates |
| `build/art.mjs` | Drawings used until a photo is approved |
| `static/` | CSS, JavaScript, images, the editor |
| `api/inquiry.js` | Receives both forms and sends email through Resend |

## Editing

Open `/admin/`, choose **Sign In Using Access Token** and use a GitHub fine-grained token limited to this repository (Contents: read and write). Saving commits to `main`, and Vercel redeploys the live site.

A project or brand is public only when its status is `published`. A photo is public only when **Approved** is on. Vercel preview deployments show drafts and photo requests; production hides them.
