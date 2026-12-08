# Female Hair Transplant Malaysia — website

Women-only hair restoration website for the Subang Jaya clinic.

- **Site:** Next.js 16 (App Router)
- **CMS:** Payload 3, built into the same app at **/admin**
- **Database:** Supabase project `medex-archive` (ejsflsdsrsrwfjsndvgq), in its own `fht_cms` schema with its own database role. Nothing else in that database is touched.
- **Images:** Vercel Blob
- **Hosting:** Vercel

## Staff access

Each person gets their own login at **/admin**. Add people under **Settings → Staff access** (admins only).

| Role | Can see and do |
|---|---|
| **Admin** | Everything: booking requests, all website content, clinic details, staff logins |
| **Marketing editor** | Website pages, treatments, journal, team, awards, photos, SEO, clinic details. No patient data |
| **Front desk** | Booking requests only: see them, WhatsApp the patient, update status and notes |

- The first person to sign up becomes Admin. After that, only admins add staff.
- Untick **Active** on a staff member to block them straight away, even if they are logged in.
- Staff cannot change their own role. Sessions end after 8 hours; 5 wrong passwords lock the login for 15 minutes.
- Email invitations and "forgot password" emails need an email service. Until one is added, the admin sets a temporary password and tells the person.

## What the team can change in the CMS (/admin)

| CMS menu | What it controls |
|---|---|
| **Settings → Clinic details** | Brand name, WhatsApp and phone numbers, address, hours, parking, Maps/Waze links, KKM licence, KKLIU number, disclaimer, assessment price, privacy notice, default share image |
| **Website pages / Journal → Home, About, Contact, Journal page** | Every heading, paragraph, card, photo, FAQ and the **SEO tab** (Google title, description, share image) |
| **Website pages → Treatments** | Treatment pages, e.g. `/female-hair-transplant`. Add a new one and it gets its own page and joins the menu and sitemap |
| **Journal → Articles** | Blog posts with drafts, author, "medically reviewed" tag, FAQ and SEO tab |
| **Clinic → Doctors & team / Awards** | People and awards on the About page |
| **Patients → Booking requests** | Every booking-form submission, with status and internal notes. Admins and front desk only |
| **Clinic → Photos & media** | All uploaded photos. Always fill in the description (alt text) |

Any photo space left empty shows a soft placeholder naming the photo that belongs there. Changes go live straight away; pages refresh on their next visit.

## Pages

`/` home · `/about` · `/female-hair-transplant` (and any other treatment) · `/journal` · `/journal/<article>` · `/contact` (booking form) · `/privacy` · `/sitemap.xml` · `/robots.txt`

SEO built in: per-page titles and descriptions, Open Graph share images, canonical URLs, a sitemap, and structured data (MedicalClinic, FAQPage, MedicalWebPage).

## Go live on Vercel (one time)

1. **Database.** In the Supabase project, the CMS uses the `fht_cms` schema and a login role that can only use that schema. Its connection string (Supavisor pooler, port 6543) goes in `DATABASE_URL`.
2. **Import the repo** into Vercel (team klinikdrinder). The framework is detected as Next.js.
3. **Connect a Blob store** to the project (Storage → Blob). This adds `BLOB_READ_WRITE_TOKEN`.
4. **Environment variables** (see `.env.example`): `DATABASE_URL`, `DATABASE_SCHEMA=fht_cms`, `PAYLOAD_SECRET`, `NEXT_PUBLIC_SERVER_URL`. Supabase's root certificate is built in (`src/certs/supabase-ca.ts`), so the connection is encrypted and verified.
5. **Deploy.** The first deploy creates the CMS tables automatically (Payload migrations).
6. **Create your admin login** at `https://<your-site>/admin`. The first visit asks you to create the first user.
7. **Starter content** (optional, recommended), once:
   ```bash
   vercel env pull .env
   npm install
   npm run seed
   ```
   It never overwrites anything already edited.
8. **Add the domain** in Vercel → Settings → Domains.

## Local development

```bash
cp .env.example .env    # point DATABASE_URL at any Postgres
npm install
npm run payload migrate
npm run seed
npm run dev             # http://localhost:3000 and http://localhost:3000/admin
```

## Changing the content model

After adding or changing fields in `src/collections` or `src/globals`:

```bash
npm run payload migrate:create describe-the-change
npm run generate:types
```

Commit the new file in `src/migrations`. Vercel applies it on the next deploy.

## Before launch: compliance checklist (Malaysia)

- MAB/KKLIU approval for advertising copy; put the number in Clinic details → Compliance.
- Show the licensed clinic's registered name and KKM licence (footer reads them from Clinic details).
- No patient testimonials, before/after photos or discount wording unless your compliance adviser confirms they are allowed.
- Publish a PDPA privacy notice (Clinic details → Compliance → Privacy notice).
- Replace every `[bracketed]` placeholder.
