# Forge-site

The Forge website, served by GitHub Pages at https://forge-health.ai/ (see `CNAME`).
Plain HTML, CSS and JavaScript. There is no build step.

## Files

- `index.html`: the homepage. All copy lives here, one commented block per section.
- `privacy.html`, `terms.html`: legal pages linked from the footer and the form.
- `thank-you.html`: where the form sends visitors after a successful registration.
- `assets/css/site.css`: design tokens (top of file) and all styles.
- `assets/js/site.js`: navigation, morning reveal, scoring demo, early-access form, contact dialog.
- `assets/img/`: the logo mark and icons, photos in WebP and JPEG, the social image, and `CREDITS.md` with sources and licences.
- `robots.txt`, `sitemap.xml`.

## Early-access form

The form posts to Web3Forms, which emails each request to the inbox that owns the
access key. Set `FORM_ACCESS_KEY` at the top of `assets/js/site.js`. The key is
public by design. Get one at web3forms.com by entering the receiving address.

The success message appears only after the service answers with `success: true`.
If sending fails, the visitor sees an error and can try again.

Browsers cache `site.js` and `site.css`. After changing either, raise the `?v=` number
on their tags in the HTML files so visitors get the new copy.

## Deploy and roll back

Merging to `main` publishes the site. To roll back, revert the merge commit on `main`.

## Open items before launch

- Founder approval of the personal figures and the 2,384 / 3,035 kcal example.
- The five category names on the hexagons (Train, Fuel, Sleep, Recover, Move) are placeholders.
- Replace the illustrative screens with approved product captures.
- Leaderboard ordering by points is illustrative; confirm the real ranking rules.
- Set `FORM_ACCESS_KEY` so the form sends by itself.
- Privacy notice and terms need review, and a legal entity name once confirmed.
- Founder portrait and documentary photos.
