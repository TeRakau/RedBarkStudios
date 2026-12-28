# Notes

Append one entry per session, newest last. Format:

```
## YYYY-MM-DD - agent name
- Done:
- Unfinished:
- Watch out for:
```

## 2026-11-29 - Claude
- Done: robots.txt now blocks AI training crawlers (GPTBot, ClaudeBot, Google-Extended, CCBot and others) and bandwidth-heavy SEO crawlers (AhrefsBot, SemrushBot and others), while search engines and AI search assistants stay allowed.
- Unfinished: Cloudflare bot settings (Bot Fight Mode, Block AI bots, AI Labyrinth, a rate-limit rule on the contact page) must be switched on by the owner in the Cloudflare dashboard. The contact form still posts to the plain FormSubmit email address, so bots can skip the in-page checks; switch the endpoint to FormSubmit's random-string alias once the owner has it.
- Watch out for: robots.txt is honor-system only. Real enforcement is at Cloudflare. Do not block Googlebot or Bingbot; the owner wants more search traffic.

## 2026-11-29 - Claude
- Done: added FormSubmit's _blacklist hidden field to the contact form so submissions with common spam phrases are dropped server-side.
- Unfinished: FormSubmit's random-string endpoint (sent to the owner when the email was confirmed) would replace the plain email in the form action. FormSubmit's docs only show the AJAX endpoint with an email address, so test the random string with /ajax/ before switching the script.
- Watch out for: keep the blacklist at 20 phrases or fewer (FormSubmit's recommendation) and avoid words real clients use, such as "SEO" on its own or "crypto".

## 2026-12-03 - Claude
- Done: Cloudflare Web Analytics is on for redbarkstudios.com (automatic setup: Cloudflare injects the beacon at its edge, so there is no script tag in the HTML). The CSP on every page now allows https://static.cloudflareinsights.com in script-src and https://cloudflareinsights.com in connect-src. privacy.html says the site uses it.
- Done (Cloudflare, Security > Settings): Bot Fight Mode on, AI Labyrinth on, and AI Crawler and Agent access policies set to Training = Block, with Search and Agents left on Allow. This covers the bot settings listed as unfinished on 2026-11-29.
- Unfinished: no rate-limit rule was added. The contact form posts straight to formsubmit.co, so a Cloudflare rate limit on the contact page would not stop form spam. The FormSubmit random-string endpoint is still the open item for that.
- Watch out for: a new page needs the same CSP hosts, or its analytics beacon is blocked. Cloudflare SSL/TLS is already Full (strict).

## 2026-12-03 - Claude (fonts and email)
- Done: fonts are self-hosted. assets/fonts.css declares Bricolage Grotesque (variable, weights 400 to 800) and Inter (variable, weights 400 to 600) from the latin woff2 files in assets/fonts/. Every page links /assets/fonts.css and preloads the Bricolage file. The CSP is now font-src 'self', and fonts.googleapis.com is gone from style-src. The Google Fonts line was removed from privacy.html.
- Done (Cloudflare): Email Routing forwards hello@redbarkstudios.com to the business Gmail inbox. The null MX and "v=spf1 -all" were replaced with Cloudflare's MX, SPF and DKIM records; DMARC p=reject is unchanged. Other addresses at the domain are dropped.
- Watch out for: only the latin subset is hosted. The → and ☰ characters fall back to system fonts. A new page must link /assets/fonts.css.

## 2026-12-03 - Claude (FormSubmit alias)
- Done: the contact form's action and AJAX fetch in index.html now use FormSubmit's random-string alias in place of the plain Gmail address.
- Done: every public mention of the Gmail address (mailto links in index.html, privacy.html and terms.html, the JSON-LD email, and the form status messages) now uses hello@redbarkstudios.com, which Cloudflare Email Routing forwards to the same Gmail inbox. tests/contact.test.cjs expects the new address.
- Found 2026-12-04: with the alias, FormSubmit's /ajax/ endpoint returns HTTP 500 when _subject contains an em dash (—). Tested one change at a time: _template=table, an empty _honey, the service field and the _blacklist all work. The subject now uses a plain hyphen. Not yet tested: non-ASCII characters typed into the message itself.

## 2026-12-05 (Claude)
- Gmail (business inbox): added a filter so mail from submissions@formsubmit.co is never sent to Spam, and moved the two FormSubmit messages out of Spam.
- Quick-check label on the contact form now stays on one line (PR "Keep the quick-check question on one line").
- Work tiles now link to the top clip on each platform, picked by views on 2026-12-05: TikTok golf chip (9,000+), YouTube Fuggler short (1,400+), Instagram Dune: Awakening reel (600+). Swap them when better clips come along.
- Still waiting on real reviews from the owner. Do not invent any.

## 2026-12-06 (Claude)
- Security: _config.yml keeps NOTES.md, AGENTS.md, CLAUDE.md, GEMINI.md and tests/ off the live site; added /.well-known/security.txt (expires 2027-12-05, renew it). Cloudflare: minimum TLS 1.2; HSTS on at the edge (12 months, includeSubDomains, no preload). GitHub ruleset "Protect main" already blocks force-push and deletion.
- CSP connect-src now includes 'self' on every page. Before this, the Cloudflare Web Analytics beacon's POST to /cdn-cgi/rum was blocked, so analytics recorded nothing.
- CSP keeps 'unsafe-inline' for scripts: Cloudflare's bot challenge injects a different inline script on each response.
- Design: stats strip under the hero (numbers measured 2026-12-05: 9,047 TikTok views on one clip, PageSpeed mobile 99 performance / 97 accessibility / 92 best practices / 100 SEO), word-by-word caption animation in the hero phones, a free sample clip and free site review offer (form options + data-service links pre-select them), "Best value per clip" badge on Creator Clipping ($10/clip vs $12/clip in packs).
- Fixes: red buttons and badges use --red2 for text contrast; .hero had no side padding below 1228px; logo images got width/height.
- Pre-existing claim to check with the owner: clipping.html and web-design.html label a tier "Most popular".

## 2026-12-06 (Claude, Google Business Profile)
- The verified Google Business Profile is owned by the owner's personal Google account. Changes made (pending Google review at the time): street address hidden, service area set to Layton, Kaysville, Fruit Heights, Clearfield, Syracuse, Roy, Farmington, Ogden, Bountiful and Salt Lake City; primary category Website designer, extra category Video editing service; hours set to "Open with no main hours"; "RedBarkStudios" corrected to "Red Bark Studios" in the description and the post. The business Gmail account was invited as a Manager.
- index.html JSON-LD sameAs now includes the Maps listing (https://maps.google.com/?cid=62730321243354551).
- Removed the business Gmail address from this file. It is still in older commits of this public repo.

## 2026-12-06 (Claude, thank-you page)
- Added thanks.html (noindex, not in sitemap.xml). After FormSubmit confirms a send, the form script goes to /thanks.html, so Google Ads can use redbarkstudios.com/thanks.html as the "request received" page. tests/contact.test.cjs checks the redirect.
- Google Ads only counts those visits if the Google tag is on the site. It is not installed: it is a third-party script, needs CSP changes and a privacy.html update, and the owner has not approved it yet.

## 2026-12-21 (Claude, site review fixes)
- Done: #contact has scroll-margin-top so the sticky header no longer covers the form labels. Links can preselect the form's service with /?service=<option text>#contact (assets/site.js ignores unknown values); the clipping and web design pages use it.
- Done: free sample clip offer added to clipping.html and free site review to web-design.html. "Most popular" badges replaced with "Best value per clip" and "Recommended". One-off packages say "2 rounds of revisions included" to match terms.html.
- Done: Work tiles show real frames from assets/work/ (public covers of the linked clips, plus a screenshot of this site). Replace the image when a tile's link changes. The Dune frame is only 360px wide and has Instagram's play button baked in; swap it for a frame from the original render.
- Done: hero shows without a fade-in, stronger focus outline, contrast fixes, autocomplete on name and email, larger footer links, clickable email on thanks.html, privacy date set to its last wording change.
- Unfinished: testimonials still need real reviews from the owner. The monthly Creator Clipping plan still says "Revisions included" because terms.html sets a limit per project, not per month.

## 2026-12-21 (Claude, monthly revisions and caching)
- Done: monthly Creator Clipping now says "1 round of revisions per clip" on index.html, clipping.html and terms.html (owner's decision). One-off projects stay at 2 rounds.
- Done: site.css and site.js links carry ?v=20261221, because Cloudflare kept serving the old files for up to 4 hours after the last merge. See AGENTS.md for when to change it.
- Done: the Dune tile uses a frame from the original 1080x1920 render.
- Unfinished: testimonials still need real reviews from the owner.

## 2026-12-21 (Claude, coffee shop concept)
- Done: concepts/coffee-shop.html, a sample site for an invented shop called Half Past Six. Linked from a wide Work tile and the web design page. The menu highlights the current time slot and the open status uses Utah time.
- Watch out for: the shop, menu and prices are made up, so keep the concept labels and noindex. The tile image is a screenshot, so retake it under a new file name if the hero changes.

## 2026-12-21 (Claude, contact form time limit)
- Done: the contact form gives up after 20 seconds and shows the email address, because the owner saw a send stay on "Sending…". tests/contact.test.cjs covers it.
- Unfinished: why that send hung is not confirmed. FormSubmit's site and preflight answered in under a second just afterwards. Delivery to the inbox still needs a successful test.

## 2026-12-21 (Claude, contact form on Cloudflare)
- Why: a test sent straight to FormSubmit's AJAX endpoint got no answer in 60 seconds, so the form no longer uses FormSubmit.
- Done: `worker/contact.mjs` answers `/api/contact`, checks the message and emails it through Cloudflare. The form, privacy policy, security headers and tests match. Spam phrases now live in the Worker and match whole words, because "cialis" used to match "specialist".
- Deployed and tested on December 22, 2026: the `CONTACT_TO` secret is set, the Worker answers on the live site, and one real test reached the owner's inbox. Changes to `worker/` do not deploy on merge; run `wrangler deploy` from `worker/`.
- Watch out for: the Worker sends from contact-form@redbarkstudios.com, so the Gmail filter for submissions@formsubmit.co does not cover it.

## 2026-12-25 (Claude, form spam protection)
- Done: the Worker now requires a matching Origin header, checks the service list, rejects web addresses in the name field, filters known spam and SEO pitches, sends repeated messages once, and logs only the reason for a rejection. Turnstile is supported but off until a site key is set in `index.html` (`data-sitekey`) and the `TURNSTILE_SECRET` secret is set on the Worker.
- Unfinished: deploy the Worker after merging. Before turning Turnstile on, add it to `privacy.html`, publish the site key first and set the secret second.
- Watch out for: a new service option must be added to both `index.html` and `SERVICES` in `worker/contact.mjs` (a test checks this). In Cloudflare, AI Crawler Training set to "Block" also blocks Googlebot and Bingbot.
