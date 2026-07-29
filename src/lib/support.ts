// Support-the-creator configuration.
//
// The app NEVER collects payment details or processes payments — it only
// opens an established donation platform (Ko-fi, Buy Me a Coffee,
// PayPal.me, …) in a new tab.
//
// The link is configured, not hardcoded: set VITE_DONATION_URL in the
// environment (Vercel → Project → Environment Variables, and .env locally).
// Until it is set, every support UI element stays hidden — a support panel
// with nowhere to send support would be noise.
export const DONATION_URL: string = ((import.meta.env.VITE_DONATION_URL as string) ?? "").trim();

export function supportEnabled(): boolean {
  return /^https:\/\//.test(DONATION_URL);
}
