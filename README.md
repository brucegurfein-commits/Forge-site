# Forge-site

The Forge website, served by GitHub Pages at https://forge-health.ai/ (see `CNAME`).
Plain HTML, CSS and JavaScript. There is no build step.

## Files

- `index.html`: the homepage. All copy lives here, one commented block per section.
- `privacy.html`, `terms.html`: legal pages linked from the footer and the form.
- `assets/css/site.css`: design tokens (top of file) and all styles.
- `assets/js/site.js`: navigation, morning reveal, scoring demo, early-access form, contact dialog.
- `assets/img/`: photos in WebP and JPEG, the social image, and `CREDITS.md` with sources and licences.
- `robots.txt`, `sitemap.xml`.

## Early-access form

`FORM_ENDPOINT` at the top of `assets/js/site.js` is empty, so the form validates the
details and hands them to the visitor's own mail app. It never shows the success
message in that mode.

To store requests on a server, set `FORM_ENDPOINT` to a URL that accepts a JSON POST
with `first_name`, `email`, `phone`, `wearable`, `adult` and `marketing_consent`.
The server must validate, rate-limit and handle duplicates: answer 2xx once the
request is stored, 409 for an email already on the list and 429 when rate-limited.
The success message appears only after a 2xx answer.

## Deploy and roll back

Merging to `main` publishes the site. To roll back, revert the merge commit on `main`.

## Open items before launch

- Founder approval of the personal figures and the 2,384 / 3,035 kcal example.
- The five category names on the hexagons (Train, Fuel, Sleep, Recover, Move) are placeholders.
- Replace the illustrative screens with approved product captures.
- Leaderboard ordering by points is illustrative; confirm the real ranking rules.
- Privacy notice and terms need review, and a legal entity name once confirmed.
- Founder portrait and documentary photos.
