# ishantara-site

Static, multi-page website for Ishantra Studio. The site uses plain HTML, CSS and JavaScript; no build step or runtime dependencies are required.

## Publishing

This is a static site, so no build workflow is needed. In the repository settings, choose **Pages → Build and deployment → Deploy from a branch**, then select **main** and **/(root)**. GitHub Pages republishes the site whenever changes are pushed to `main`.

The repository is public, so it can use GitHub Pages on GitHub Free. The `CNAME` file is set to `ishantara.com`; also add that custom domain in Pages settings and point the domain's DNS records to GitHub Pages at the DNS provider. DNS changes and HTTPS provisioning can take time.

## Waitlist

The signup form opens a prefilled email to `contact@ishantara.com`. It does not submit or store visitor details on the site. Connect a mailing-list provider before replacing this with a server-backed signup form.

## Motion and sound

The homepage and game landing page use CSS and JavaScript for motion effects. Optional ambient sound and interface cues are synthesized locally in the visitor's browser with the Web Audio API. Sound is off until the visitor turns it on; no audio is recorded, stored or sent.