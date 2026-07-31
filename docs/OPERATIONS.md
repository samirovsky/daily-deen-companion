# Operations guide — admin sign-in, Google OAuth, custom domain & SEO

Everything in this file is a **manual step for the operator** (things only you
can do in external dashboards). The app code is already deployed and waiting
for these.

---

## 1. Admin sign-in (works today, via email code)

Go to `https://daily-deen-companion.vercel.app/admin` → enter
`tbib.samir@gmail.com` → **Send code** → type the code from the email →
**Verify**. That's it — no other configuration is required.

- The sign-in form exists **only** on the `/admin` URL. There is no sign-in
  button anywhere else in the app.
- Signing in grants nothing by itself. Only `tbib.samir@gmail.com` is in the
  `admin_emails` allowlist (readable only by the database itself — no client
  role can read or write it), and every admin query is filtered server-side by
  `public.is_admin()`. Any other account that signs in sees "This page is
  restricted" and an empty database view — there is no UI or flow to request
  admin rights.
- To ever add/remove an admin you would run SQL as service role; nothing in
  the app can do it.

### 1a. Branded OTP email (recommended, one paste)

By default Supabase sends its plain "Magic Link" template. To send a clean,
branded email that shows the 6-digit code, open your backend dashboard
(Lovable → your project → Cloud/Users → Auth settings → **Email templates**,
or Supabase dashboard → Authentication → Email Templates if you have direct
access), select the **Magic Link** template, and replace the body with:

```html
<div style="max-width:480px;margin:0 auto;font-family:Georgia,'Times New Roman',serif;color:#1c1917;background:#fdfaf6;border:1px solid #e7e0d4;border-radius:12px;padding:32px;">
  <p style="margin:0;font-size:12px;letter-spacing:.18em;text-transform:uppercase;color:#b8860b;font-weight:bold;">Sakina</p>
  <h1 style="margin:8px 0 0;font-size:22px;font-weight:500;">Your sign-in code</h1>
  <p style="margin:16px 0 0;font-size:14px;line-height:1.6;color:#57534e;">
    Use this one-time code to sign in. It expires in one hour. If you did not
    request it, you can safely ignore this email.
  </p>
  <p style="margin:24px 0;text-align:center;">
    <span style="display:inline-block;font-size:32px;letter-spacing:.35em;font-weight:bold;background:#f5f0e8;border:1px solid #e7e0d4;border-radius:10px;padding:14px 22px;">{{ .Token }}</span>
  </p>
  <p style="margin:0;font-size:12px;color:#a8a29e;">Sakina — Daily Deen Companion</p>
</div>
```

Set the subject to: `Your Sakina sign-in code`.

The `{{ .Token }}` placeholder is what makes the 6-digit code appear. Until
you paste this, the default Supabase email is sent instead — it may show a
link rather than a code; the code-entry flow needs the template above.

---

## 2. Google sign-in (optional, needs your own Google credentials)

Why it currently can't work: the Supabase project has Google "enabled" only
through Lovable's own proxy (an endpoint that exists only on Lovable hosting —
this was the source of the 404). For Google sign-in on Vercel you need your
own OAuth client. Checklist, in order:

**Google Cloud Console** (console.cloud.google.com):
1. Create/select a project → **APIs & Services → OAuth consent screen**:
   External, app name `Sakina`, your support email, add your domain later.
2. **APIs & Services → Credentials → Create credentials → OAuth client ID**:
   - Application type: **Web application**
   - Authorized JavaScript origins:
     - `https://daily-deen-companion.vercel.app`
     - (add `https://your-domain` once bought)
   - Authorized redirect URI (exactly this, nothing else is needed):
     - `https://spenwwhfmqncyiiekwoi.supabase.co/auth/v1/callback`
3. Copy the **Client ID** and **Client Secret**.

**Supabase / Lovable dashboard** (Auth → Providers → Google):
4. Paste the Client ID and Client Secret. Save.

**Redirect allowlist** (Auth → URL Configuration):
5. Ensure `https://daily-deen-companion.vercel.app` (and later your domain)
   are in the allowed redirect URLs list.

After that, the "Continue with Google" button on `/auth` works as-is — the
code already calls the standard Supabase OAuth flow. When you attach a custom
domain, add it in steps 2 and 5; the Supabase callback URI in step 2 never
changes.

Note: Google sign-in does not bypass anything — an arbitrary Google account
that signs in is still not the admin.

---

## 3. Custom domain + SEO go-live

The app never hardcodes a domain. Absolute URLs, canonicals, robots.txt and
sitemap.xml all derive from the `VITE_SITE_URL` build-time variable, falling
back to `https://daily-deen-companion.vercel.app`.

1. **Buy the domain** at any registrar (or directly in Vercel: Project →
   Settings → Domains → Buy).
2. **Attach it**: Vercel → Project → Settings → **Domains** → Add → enter the
   domain. Choose the redirect so `www` → apex (or the reverse — pick one
   canonical host).
3. **DNS records to expect** (registrar-side, if not bought on Vercel):
   - Apex (`example.com`): `A` record → `76.76.21.21`
   - `www`: `CNAME` → `cname.vercel-dns.com`
   Vercel's Domains screen shows the exact values and verifies them live;
   HTTPS certificates are issued automatically once DNS propagates.
4. **Set the site URL** and redeploy:
   ```bash
   vercel env add VITE_SITE_URL production
   # paste: https://your-domain.tld   (no trailing slash)
   ```
   then push any commit (or `vercel deploy --prod`). This single variable
   switches every canonical tag, og:url, robots.txt Sitemap line and all 118
   sitemap entries to the new domain.
5. **Google Search Console** (search.google.com/search-console): Add property
   → Domain → verify via the TXT record it gives you (added at your
   registrar) → **Sitemaps** → submit `https://your-domain.tld/sitemap.xml`.
6. **Bing Webmaster Tools** (bing.com/webmasters): Add site — you can import
   directly from Search Console — and submit the same sitemap.
7. Keep the vercel.app URL working (it will 308-redirect to the domain once
   the domain is primary), so old links keep resolving.

**Realistic expectations**: indexing of a new domain typically starts within
days and settles over 4–8 weeks. Nobody can promise rankings or traffic —
anyone who does is selling something. What is in your control: the technical
signals are now in place (unique titles/descriptions, canonicals, sitemap,
robots, structured data, fast CDN-cached SSR pages), and the 114 surah reader
pages give search engines real, original-Arabic content to index.

---

## 4. Security posture (what is already enforced)

- All user tables (`profiles`, `daily_logs`) are RLS-scoped to `auth.uid()`;
  the anonymous role has **no** grants on them.
- `error_reports` / `feedback`: anonymous **insert-only** with size-capped
  columns; reads/updates require `is_admin()`.
- `admin_emails`: unreadable and unwritable by any client role; a trigger
  reverts any non-service-role change to `profiles.is_admin`.
- Every response now carries HSTS, `nosniff`, `frame-ancestors 'none'` +
  `X-Frame-Options: DENY`, a strict referrer policy, and a Permissions-Policy
  that denies camera/microphone/payment and limits geolocation to same-origin
  (used by the prayer-location picker).
- `/admin` responses are `no-store` (never CDN-cached) and `noindex`, and the
  route is absent from the sitemap and disallowed in robots.txt.
