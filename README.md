# Tankload Websites

A digital services brand under Kolombo Web Enterprise, Nairobi, Kenya.

A responsive portfolio site for selected software projects, technical field work, professional services, and contact links.

## Contents

- `index.html` — portfolio landing page
- `about.html` — professional profile and CV
- `portfolio.js` — renders projects, services, field work, and contact links
- `content/site.json` — editable portfolio content
- `projects/` — project previews linked from the portfolio
- `.github/workflows/pages.yml` — publishes the site with GitHub Pages

## View the site

The site loads its content from `content/site.json`, so serve it over HTTP rather than opening `index.html` directly.

- **GitHub Pages:** push the repository to the `main` branch and set **Settings → Pages → Build and deployment → Source** to **GitHub Actions**. The workflow publishes the site after each push.
- **Local preview on Windows:** double-click `LAUNCH_PORTFOLIO.bat`. It uses Python's built-in HTTP server when available, or the XAMPP PHP runtime as a fallback.

The homepage opens with the second MP4 scene in `content/videos/`. The first
scene loops quietly as a lightly brightened background behind the home hero.
When the opening scene ends, a green pixel wave reveals the CMD-inspired
assistant. After the intro completes, navigating away and returning home in
the same tab does not replay it; refreshing the page starts the intro again.
Video playback respects reduced-motion preferences and has no visible video
controls. Publish only video footage and photos you own or have permission to
use.

Visitors to the published GitHub Pages site do not need to install Python or any other software.

## Update portfolio content

Edit `content/site.json` to update the brand, introduction, projects, rates, field-work images, and contact links. Use valid image paths relative to the repository root and full URLs for external profiles. Keep each project's `url` pointed at an existing page in `projects/`.

The homepage section chooser is a circular carousel: scroll over it or focus a
section link and use the arrow keys to rotate. Its five destinations remain
ordinary links, so Enter, clicking, and touch selection open the selected page.
The Kolombo Assistant matches visitor-entered words locally against projects,
services, technical work, certificates, and `profileSkills` in `content/site.json`.
It highlights recognized words and links to the closest matching portfolio
entry. It is a keyword search—not a generative AI service—and does not send or
save the visitor's search. Update `profileSkills` to keep the CV and assistant
search results in sync.

The Contact page form validates the visitor's details and prepares an email draft
in the visitor's email application. It does not send or store messages; a
server-backed form needs a separately configured form provider or backend.
Project/demo status and professional credentials are described as provided and
should be kept accurate; do not present a self-assigned trust score as a
verification.

## Add your own images

The uploaded portfolio images currently live directly in `content/images/`.
Their exact filenames and relative paths are referenced by `content/site.json`.
When adding another image, keep the original in that folder and update the
matching `previewImage` or `image` field. Large portfolio photos have optimized
WebP display versions in `content/images/optimized/`; keep source originals
unchanged when replacing or regenerating those versions. Use only material you
have permission to publish. Referee photos and direct contact details should be
added only with each referee's consent.
