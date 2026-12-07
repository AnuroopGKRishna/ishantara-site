# ishantara-site

Static, multi-page website for Ishantra Studio. The site uses plain HTML, CSS and JavaScript; no build step or runtime dependencies are required.

## Publishing

The GitHub Actions workflow deploys the contents of `main` to GitHub Pages after each push. In the repository settings, set **Pages → Build and deployment → Source** to **GitHub Actions** if it is not selected automatically.

The repository can stay private while the published site is public, provided the GitHub account plan supports Pages from a private repository. The `CNAME` file is set to `ishantara.com`; also add that custom domain in Pages settings and point the domain's DNS records to GitHub Pages at the DNS provider. DNS changes and HTTPS provisioning can take time.

## Waitlist

The signup form opens a prefilled email to `contact@ishantara.com`. It does not submit or store visitor details on the site. Connect a mailing-list provider before replacing this with a server-backed signup form.