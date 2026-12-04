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
- Done (Cloudflare): Email Routing forwards hello@redbarkstudios.com to redbarkstudios@gmail.com. The null MX and "v=spf1 -all" were replaced with Cloudflare's MX, SPF and DKIM records; DMARC p=reject is unchanged. Other addresses at the domain are dropped.
- Watch out for: only the latin subset is hosted. The → and ☰ characters fall back to system fonts. A new page must link /assets/fonts.css.

## 2026-12-03 - Claude (FormSubmit alias)
- Done: the contact form's action and AJAX fetch in index.html now use FormSubmit's random-string alias in place of the plain Gmail address.
- Done: every public mention of the Gmail address (mailto links in index.html, privacy.html and terms.html, the JSON-LD email, and the form status messages) now uses hello@redbarkstudios.com, which Cloudflare Email Routing forwards to the same Gmail inbox. tests/contact.test.cjs expects the new address.
- Found 2026-12-04: with the alias, FormSubmit's /ajax/ endpoint returns HTTP 500 when _subject contains an em dash (—). Tested one change at a time: _template=table, an empty _honey, the service field and the _blacklist all work. The subject now uses a plain hyphen. Not yet tested: non-ASCII characters typed into the message itself.


## 2026-12-04 - Codex
- Done: revised the public terms page with clearer project start, scope approval, 14-day in-scope defect fixes, client inactivity pause/closure, cancellation accounting, and 7-business-day refund processing.
- Done: aligned Website Care pricing on the homepage and web-design page with the owner's stated $80/$100/$120 monthly rates; the written plan specifies exact price and included work.
- Unfinished: changes are on a review branch and need owner review/merge before they appear on the live site; final terms should be reviewed by a Utah business attorney.
- Watch out for: the client agreement or proposal must state how work completed before cancellation is valued and what each monthly service includes.
