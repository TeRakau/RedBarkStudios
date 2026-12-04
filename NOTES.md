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
