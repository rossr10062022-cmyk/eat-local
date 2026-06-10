## Goal
On Add Restaurant submit, automatically email the details to **trevor.venn@edenonegroup.co.uk** and **ross@edenonegroup.co.uk**, send a branded confirmation to the restaurant, and show them a "your request has been sent to our team" welcome page.

## User flow
1. User fills the Add Restaurant form → clicks **Add restaurant**.
2. Button shows "Sending…" briefly while two emails are queued.
3. User lands on `/welcome/$id` showing: *"Thanks — your request has been sent to a member of our team. We'll be in touch shortly."* + £99/month offer + Download PDF button.
4. Trevor + Ross receive the full submission by email.
5. The restaurant receives a branded confirmation email.

## Setup (one-time, handled in this turn)
- Enable **Lovable Cloud** (required to send email reliably).
- Set up an **email domain** — you'll see a one-time popup to add DNS records (recommended subdomain: `notify.edenonegroup.co.uk`). Emails start sending once verified.
- Scaffold Lovable's app-email infrastructure.

## Technical changes

### Email templates (`src/lib/email-templates/`)
- `new-restaurant-notification.tsx` — internal email with every submitted field (name, cuisine, address, postcode, mobile, email, website / "needs website built", lat/lng).
- `restaurant-confirmation.tsx` — branded MyTakeout confirmation with the £99/month offer summary.
- Register both in `src/lib/email-templates/registry.ts`.

### New public server route
- `src/routes/api/public/restaurant-signup.ts` — POST endpoint:
  - Validates input with Zod (name 1–200, cuisine, address 1–500, postcode 1–10, mobile 1–30, email valid, optional website, lat/lng numbers).
  - Recipients for the internal email are **hardcoded server-side** (Trevor + Ross) so they can't be changed from the client.
  - Calls `/lovable/email/transactional/send` twice (internal notification + restaurant confirmation) with service-role auth, using an idempotency key derived from restaurant id + template name.
  - Returns `{ ok: true }`; never blocks the user on email failure.

### Frontend changes
- `src/routes/add.tsx` — after `addRestaurant(...)`, `await fetch('/api/public/restaurant-signup', { method: 'POST', body: JSON.stringify(payload) })` (best-effort), show "Sending…" state on the button, then navigate to `/welcome/$id`.
- `src/routes/welcome.$id.tsx` — change the headline to **"Your request has been sent to our team"** and subcopy to confirm a team member will be in touch. Remove the "Get Started" mailto button (no longer needed). Keep the £99/month offer block and the **Download PDF** button.

No changes to the data model or store.
