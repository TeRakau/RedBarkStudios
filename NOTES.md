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
