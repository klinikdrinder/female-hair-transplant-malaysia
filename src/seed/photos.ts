/**
 * Copies the approved photos into the CMS (Photos & media) and places them in
 * photo slots that are still empty. Never replaces a photo someone has chosen.
 * Safe to run more than once.
 *   npm run seed:photos
 */
import fs from 'fs'
import path from 'path'
import { getPayload } from 'payload'
import sharp from 'sharp'
import config from '@payload-config'

const payload = await getPayload({ config })
const log = (m: string) => payload.logger.info(`[photos] ${m}`)

const HIGGSFIELD = 'https://d8j0ntlcm91z4.cloudfront.net/user_3DF4ZzlqEG5Iil9GMQ89qUcUyfJ/'
const KLING = (id: string) => `https://s15-kling.klingai.com/klingai-stream-sgp/kling/agent/${id}.png?x-kcdn-pid=112372`

type Photo = {
  alt: string
  url?: string
  /** File in /seed-media (real clinic photos). */
  local?: string
  /** Optional crop as fractions of the image: [left, top, width, height]. */
  crop?: [number, number, number, number]
  width?: number
}

// Real photos of Datuk Dr Inder (supplied by the clinic), then AI illustrations
// (no identifiable faces, no treatment results).
const PHOTOS = {
  drPortrait: { local: 'dr-inder-portrait.jpg', alt: 'Datuk Dr Inder, hair restoration surgeon, in surgical scrubs with loupes and a stethoscope', width: 1200 },
  drTheatre: { local: 'dr-inder-theatre.jpg', alt: 'Datuk Dr Inder in surgical gown and headlight loupes, holding a stethoscope', width: 1000 },
  drAvatar: { local: 'dr-inder-avatar.jpg', alt: 'Portrait of Datuk Dr Inder', width: 600 },

  parting: { url: HIGGSFIELD + 'hf_20261208_050813_b390cce1-2e1c-4559-b671-bb3ac2cf8086.png', alt: "Top-down view of a woman's dark hair with a centre parting" },
  hairline: { url: HIGGSFIELD + 'hf_20261208_050813_fd2bbd3c-b67c-42e2-8227-6c93b498be05.png', alt: "Side view of a woman's forehead and natural hairline" },
  traction: { url: HIGGSFIELD + 'hf_20261208_050814_59be7757-c60b-4e63-b94c-a801d8b8f5a4.png', alt: 'Long dark hair tied in a tight high bun, seen from behind' },
  postpartum: { url: HIGGSFIELD + 'hf_20261208_050813_215d2319-a220-4e04-9f87-5b6d67e1ed7e.png', alt: 'Mother holding her sleeping newborn, seen from behind' },
  crown: { url: HIGGSFIELD + 'hf_20261208_050814_f138f996-7b69-405f-87b2-231ebda0de3c.png', alt: "The crown of a woman's head seen from above" },
  eyebrow: { url: HIGGSFIELD + 'hf_20261208_050814_c128508d-9cc7-4846-8210-3f1f56af613e.png', alt: 'Close-up of a natural, softly groomed eyebrow' },
  room: { url: HIGGSFIELD + 'hf_20261208_050812_ca84597b-00fc-4aa7-9601-1b1ef36b4fc4.png', alt: 'Calm private consultation room with an armchair and flowers' },

  marker: { url: KLING('33ebfd13606093f8e1f76de0a17c6907_c2pa_f154ea6504b7786687c1020e'), alt: "Doctor's gloved hands drawing a soft hairline with a skin marker" },
  scope: { url: KLING('4f4ed6cbcafd6d621b9a6a8deeda7174_c2pa_90c4a4677d5ffb3b7efb65ff'), alt: "Scalp camera on a woman's parting with magnified follicles on a screen" },
  brushing: { url: KLING('86a7edfec726236e1ef9b5dc6e3dc385_c2pa_fea26d3d7297d1264c16c4e5'), alt: 'Woman brushing her long dark hair by a sunny window' },
  phone: { url: KLING('2b5c8927806793f48a5cfda4a59a544d_c2pa_cef6efe1556c4c07c5e2241a'), alt: 'Hands holding a phone with a chat open, next to a cup of tea' },
  plan: { url: KLING('c0c6c0aeb872ff8ae3b7b3dccce9516e_c2pa_cbc4c159ae46937d537f5170'), alt: 'Clipboard with a hairline diagram on a marble desk' },
  recovery: { url: KLING('5de642f0263bb6bb78972432c79dd532_c2pa_32a7afca12158861aec6f996'), alt: 'Woman in a pink headscarf relaxing by a window with tea' },
  reception: { url: KLING('127da5650e38e02065eae778d40b89b8_c2pa_89d8e5d834c87d1e164b1bb6'), alt: 'Clinic reception with a cream desk, arched mirror and flowers' },
  lounge: { url: KLING('1439666b1322af23ac612a9684de0563_c2pa_df790c51624a544ffc5df599'), alt: 'Quiet clinic lounge with an arched doorway and soft armchairs' },
  tablet: { url: KLING('cf4fc25fdd06365041f626e49425fcb7_c2pa_c6faf82a04c5d7fcccd6c205'), alt: 'Doctor explaining a hair-zone diagram on a tablet' },
  donor: { url: KLING('d925fc71e6cddeb206cd000a1399ad9d_c2pa_5ffc1a839b643e28494c711c'), alt: 'Gloved hand lifting long dark hair to show the hidden area underneath' },
  temple: { url: KLING('11cec7b02d8ccfa138375f87060f5301_c2pa_5a3f147bc00ecbd620043a67'), alt: "A woman's temple and hairline with hair in a low bun" },
  sidepart: { url: KLING('5f17c10f0dbba7b1297984b1f5cd0012_c2pa_eb7c0c6f226f1220ae115e62'), alt: 'Hand parting long dark hair at the side' },
  chair: { url: KLING('1a8cafbbaf6cf7a6a0fa4d15daa622e3_c2pa_a930592aa9b7a64af91b51ae'), alt: 'Bright procedure room with a cushioned treatment chair' },
  follicles: { url: KLING('57ec3f8382af8fb4e82dcd4f64fc4644_c2pa_64704fb1b864904355081df7'), alt: 'Hair follicle grafts arranged in a glass dish' },
  grafting: {
    url: KLING('26c83f3545888729b69206616b375ba8_c2pa_1dd13b58dd347f78c0bfbf83'),
    alt: 'Gloved hands holding fine implanter tools over a sterile drape',
    crop: [0, 0.45, 1, 0.55],
  },
  kit: { url: KLING('4a15ee72ce3a32e2daeeebe007544482_c2pa_324c56e61d5eb818473cbe72'), alt: 'Aftercare kit with shampoo, headband, neck pillow and silk scarf' },
  entrance: { url: KLING('244c6b32a5c9ad0cac6be80ab5bedc06_c2pa_366278ec6385a9e9a1c2e609'), alt: 'Glass entrance of a boutique clinic with potted palms' },
} satisfies Record<string, Photo>
type Key = keyof typeof PHOTOS

async function load(key: Key, p: Photo): Promise<Buffer | null> {
  // PHOTOS_DIR (optional, for testing): read <key>.jpg from a local folder instead of downloading.
  if (process.env.PHOTOS_DIR && !p.local) {
    const f = `${process.env.PHOTOS_DIR}/${key}.jpg`
    return fs.existsSync(f) ? fs.readFileSync(f) : null
  }
  if (p.local) return fs.readFileSync(path.resolve(process.cwd(), 'seed-media', p.local))
  const res = await fetch(p.url!)
  if (!res.ok) {
    log(`skipped ${key}: download failed (${res.status})`)
    return null
  }
  return Buffer.from(await res.arrayBuffer())
}

const ids = {} as Partial<Record<Key, number>>
for (const [key, p] of Object.entries(PHOTOS) as [Key, Photo][]) {
  const name = `fht-${key.replace(/[A-Z]/g, (c) => '-' + c.toLowerCase())}.jpg`
  const existing = await payload.find({ collection: 'media', where: { filename: { equals: name } }, limit: 1, depth: 0 })
  if (existing.docs[0]) {
    ids[key] = existing.docs[0].id
    continue
  }
  const source = await load(key, p)
  if (!source) continue
  let img = sharp(source)
  if (p.crop) {
    const meta = await img.metadata()
    const [l, t, w, h] = p.crop
    img = sharp(source).extract({
      left: Math.round(l * meta.width!),
      top: Math.round(t * meta.height!),
      width: Math.round(w * meta.width!),
      height: Math.round(h * meta.height!),
    })
  }
  const data = await img.resize({ width: p.width ?? 1600, withoutEnlargement: true }).jpeg({ quality: 82 }).toBuffer()
  const doc = await payload.create({ collection: 'media', data: { alt: p.alt }, file: { data, mimetype: 'image/jpeg', name, size: data.length } })
  ids[key] = doc.id
  log(`uploaded ${name}`)
}

type Item = { title?: string; image?: unknown }
/** Fill the image of items whose title matches, only where no image is set yet. */
const fill = (items: Item[] | null | undefined, byTitle: Record<string, Key>) => {
  let changed = false
  for (const it of items ?? []) {
    const key = it.title ? byTitle[it.title] : undefined
    if (key && ids[key] && !it.image) {
      it.image = ids[key]
      changed = true
    }
  }
  return changed
}
/** Fill one image field on a group, only if empty. */
const fillOne = (group: object | null | undefined, field: string, key: Key) => {
  const g = group as Record<string, unknown> | null | undefined
  if (g && !g[field] && ids[key]) {
    g[field] = ids[key]
    return true
  }
  return false
}

// ---------- Home ----------
const home = await payload.findGlobal({ slug: 'home', depth: 0 })
const homeChanged = [
  fillOne(home.hero, 'image', 'drPortrait'),
  fill(home.concerns?.items, {
    'A widening parting': 'parting',
    'A high or receding hairline': 'hairline',
    'Traction hair loss': 'traction',
    'After pregnancy or hormones': 'postpartum',
    'Thinning crown': 'crown',
    'Thin or over-plucked eyebrows': 'eyebrow',
  }),
  fill(home.why?.items, {
    'A woman doctor plans your case': 'marker',
    'Private and hijab-friendly': 'room',
    'Diagnosis before any procedure': 'scope',
    'Follow-up for the full year': 'brushing',
  }),
  fill(home.treatments?.items, {
    'Hair & scalp diagnosis': 'scope',
    'Medical & regenerative therapy': 'chair',
    'Female hair transplant (FUE)': 'donor',
    'Hairline design & lowering': 'temple',
    'Eyebrow transplant': 'eyebrow',
  }),
  fillOne(home.doctor, 'image', 'drTheatre'),
  fill(home.process?.steps, {
    'Send photos on WhatsApp': 'phone',
    'Private consultation': 'tablet',
    'Your written plan': 'plan',
    'Treatment & aftercare': 'recovery',
  }),
  fillOne(home.cost, 'image', 'reception'),
  fillOne(home, 'faqImage', 'tablet'),
  fillOne(home.cta, 'image', 'lounge'),
].some(Boolean)
if (homeChanged) {
  await payload.updateGlobal({
    slug: 'home',
    data: { hero: home.hero, concerns: home.concerns, why: home.why, treatments: home.treatments, doctor: home.doctor, process: home.process, cost: home.cost, faqImage: home.faqImage, cta: home.cta },
  })
  log('home page photos placed')
}

// ---------- About ----------
const about = await payload.findGlobal({ slug: 'about', depth: 0 })
const aboutChanged = [
  fillOne(about.hero, 'image', 'lounge'),
  fillOne(about.story, 'image', 'room'),
  fillOne(about.founder, 'image', 'drTheatre'),
  fill(about.values?.items, { 'Diagnosis first': 'scope', 'Privacy, always': 'reception', 'Honest expectations': 'plan' }),
  fillOne(about.cta, 'image', 'reception'),
].some(Boolean)
if (aboutChanged) {
  await payload.updateGlobal({ slug: 'about', data: { hero: about.hero, story: about.story, founder: about.founder, values: about.values, cta: about.cta } })
  log('about page photos placed')
}

// Founder's team card and article byline
const founder = (await payload.find({ collection: 'team', sort: 'order', limit: 1, depth: 0 })).docs[0]
if (founder && !founder.photo && ids.drAvatar) {
  await payload.update({ collection: 'team', id: founder.id, data: { photo: ids.drAvatar } })
  log('founder photo placed')
}

// ---------- Contact ----------
const contact = await payload.findGlobal({ slug: 'contact', depth: 0 })
const contactChanged = [
  fillOne(contact.cards, 'whatsappImage', 'phone'),
  fillOne(contact.cards, 'callImage', 'reception'),
  fillOne(contact.cards, 'visitImage', 'entrance'),
  fillOne(contact.visit, 'image', 'lounge'),
  fillOne(contact.booking, 'asideImage', 'room'),
  fillOne(contact.hero, 'image', 'recovery'),
].some(Boolean)
if (contactChanged) {
  await payload.updateGlobal({ slug: 'contact', data: { hero: contact.hero, cards: contact.cards, visit: contact.visit, booking: contact.booking } })
  log('contact page photos placed')
}

// ---------- Journal ----------
const journal = await payload.findGlobal({ slug: 'journal', depth: 0 })
if (fillOne(journal.hero, 'image', 'brushing')) {
  await payload.updateGlobal({ slug: 'journal', data: { hero: journal.hero } })
  log('journal photo placed')
}

// ---------- Treatment page ----------
const t = (await payload.find({ collection: 'treatments', where: { slug: { equals: 'female-hair-transplant' } }, limit: 1, depth: 0 })).docs[0]
if (t) {
  const tChanged = [
    fillOne(t, 'heroImage', 'donor'),
    fillOne(t, 'cardImage', 'room'),
    fillOne(t.aftercare, 'image', 'recovery'),
    fillOne(t, 'faqImage', 'scope'),
    fill(t.fits?.items, { 'High forehead': 'hairline', 'Temple recession': 'temple', 'Traction loss': 'traction', 'Scars and gaps': 'sidepart' }),
    fill(t.steps?.items, {
      'Design your hairline': 'marker',
      'Numb the area': 'chair',
      'Collect the follicles': 'follicles',
      'Place each graft': 'grafting',
      'Go home the same day': 'kit',
    }),
  ].some(Boolean)
  if (tChanged) {
    await payload.update({ collection: 'treatments', id: t.id, data: { heroImage: t.heroImage, cardImage: t.cardImage, fits: t.fits, steps: t.steps, aftercare: t.aftercare, faqImage: t.faqImage } })
    log('treatment page photos placed')
  }
}

// ---------- Journal article cover ----------
const post = (await payload.find({ collection: 'posts', where: { slug: { equals: 'why-women-lose-hair' } }, limit: 1, depth: 0 })).docs[0]
if (post && !post.cover && ids.parting) {
  await payload.update({ collection: 'posts', id: post.id, data: { cover: ids.parting } })
  log('article cover placed')
}

// ---------- Header logo (transparent PNG) ----------
const settings = await payload.findGlobal({ slug: 'settings', depth: 0 })
if (!settings.logo) {
  const name = 'fht-logo.png'
  let logo = (await payload.find({ collection: 'media', where: { filename: { equals: name } }, limit: 1, depth: 0 })).docs[0]
  if (!logo) {
    const data = fs.readFileSync(path.resolve(process.cwd(), 'seed-media', name))
    logo = await payload.create({
      collection: 'media',
      data: { alt: 'Female Hair Transplant Malaysia logo' },
      file: { data, mimetype: 'image/png', name, size: data.length },
    })
  }
  await payload.updateGlobal({ slug: 'settings', data: { logo: logo.id } })
  log('header logo placed')
}

log('done')
process.exit(0)
