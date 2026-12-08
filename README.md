# Female Hair Transplant Malaysia — website

Women-only hair restoration website for the Subang Jaya clinic.

- **Site:** Next.js 16 (App Router)
- **CMS:** Payload 3, built into the same app at **/admin**
- **Database:** your Supabase Postgres
- **Images:** Supabase Storage
- **Hosting:** Vercel

## What the team can change in the CMS (/admin)

| CMS menu | What it controls |
|---|---|
| **Site → Clinic details** | Brand name, WhatsApp and phone numbers, address, hours, parking, Maps/Waze links, KKM licence, KKLIU number, disclaimer, assessment price, privacy notice, default share image |
| **Pages → Home / About / Contact / Journal page** | Every heading, paragraph, card, photo, FAQ and the **SEO tab** (Google title, description, share image) |
| **Content → Treatments** | Treatment pages, e.g. `/female-hair-transplant`. Add a new one and it gets its own page and joins the menu and sitemap |
| **Content → Journal articles** | Blog posts with drafts, author, "medically reviewed" tag, FAQ and SEO tab |
| **Clinic → Team / Awards** | People and awards on the About page |
| **Clinic → Enquiries** | Every booking-form submission. Only signed-in staff can see these |
| **Site → Media** | All uploaded photos. Always fill in the description (alt text) |

Any photo space left empty shows a soft placeholder naming the photo that belongs there. Changes go live straight away; pages refresh on their next visit.

## Pages

`/` home · `/about` · `/female-hair-transplant` (and any other treatment) · `/journal` · `/journal/<article>` · `/contact` (booking form) · `/privacy` · `/sitemap.xml` · `/robots.txt`

SEO built in: per-page titles and descriptions, Open Graph share images, canonical URLs, a sitemap, and structured data (MedicalClinic, FAQPage, MedicalWebPage).

## Go live on Vercel (one time)

1. **Import the repo.** Vercel → Add New → Project → pick this GitHub repo. The framework is detected as Next.js.
2. **Connect Supabase.** Your team already has the Supabase integration. In the project, go to Storage (or Integrations) and connect your Supabase database. This adds `POSTGRES_URL` and the other database variables automatically.
3. **Create the image bucket.** In Supabase: Storage → New bucket → name it `media`. Then Storage → Settings → S3 Connection → copy the endpoint and region, and create an access key.
4. **Add environment variables** in Vercel (Settings → Environment Variables). Use `.env.example` as the list:
   - `PAYLOAD_SECRET`: a long random string
   - `NEXT_PUBLIC_SERVER_URL`: e.g. `https://femalehairtransplantmalaysia.com`
   - `S3_BUCKET`, `S3_ENDPOINT`, `S3_REGION`, `S3_ACCESS_KEY_ID`, `S3_SECRET_ACCESS_KEY`
   - If the build fails with a certificate error, add `DATABASE_CA_CERT` (Supabase → Database → SSL certificate).
5. **Deploy.** The first deploy creates the database tables automatically (Payload migrations).
6. **Create your admin login.** Open `https://<your-site>/admin`. The first visit asks you to create the first user.
7. **Fill in the starter content** (optional, recommended). Run once from a computer with the Vercel env vars pulled:
   ```bash
   vercel env pull .env
   npm install
   npm run seed
   ```
   This copies in all the approved design text. It never overwrites anything already edited.
8. **Add the domain.** Vercel → Settings → Domains → `femalehairtransplantmalaysia.com`.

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
