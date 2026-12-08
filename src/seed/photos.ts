/**
 * Copies the approved card photos into the CMS (Photos & media) and places them in
 * photo slots that are still empty. Never replaces a photo someone has chosen.
 * Safe to run more than once.
 *   npm run seed:photos
 */
import { getPayload } from 'payload'
import sharp from 'sharp'
import config from '@payload-config'

const payload = await getPayload({ config })
const log = (m: string) => payload.logger.info(`[photos] ${m}`)

const CDN = 'https://d8j0ntlcm91z4.cloudfront.net/user_3DF4ZzlqEG5Iil9GMQ89qUcUyfJ/'

// AI-generated illustrations (no identifiable faces, no treatment results).
const PHOTOS = {
  parting: { file: 'hf_20261208_050813_b390cce1-2e1c-4559-b671-bb3ac2cf8086.png', alt: "Top-down view of a woman's dark hair with a centre parting" },
  hairline: { file: 'hf_20261208_050813_fd2bbd3c-b67c-42e2-8227-6c93b498be05.png', alt: "Side view of a woman's forehead and natural hairline" },
  traction: { file: 'hf_20261208_050814_59be7757-c60b-4e63-b94c-a801d8b8f5a4.png', alt: 'Long dark hair tied in a tight high bun, seen from behind' },
  postpartum: { file: 'hf_20261208_050813_215d2319-a220-4e04-9f87-5b6d67e1ed7e.png', alt: 'Mother holding her sleeping newborn, seen from behind' },
  crown: { file: 'hf_20261208_050814_f138f996-7b69-405f-87b2-231ebda0de3c.png', alt: "The crown of a woman's head seen from above" },
  eyebrow: { file: 'hf_20261208_050814_c128508d-9cc7-4846-8210-3f1f56af613e.png', alt: 'Close-up of a natural, softly groomed eyebrow' },
  room: { file: 'hf_20261208_050812_ca84597b-00fc-4aa7-9601-1b1ef36b4fc4.png', alt: 'Calm private consultation room with an armchair and flowers' },
} as const
type Key = keyof typeof PHOTOS

const ids = {} as Record<Key, number>
for (const [key, p] of Object.entries(PHOTOS) as [Key, (typeof PHOTOS)[Key]][]) {
  const name = `fht-${key}.jpg`
  const existing = await payload.find({ collection: 'media', where: { filename: { equals: name } }, limit: 1, depth: 0 })
  if (existing.docs[0]) {
    ids[key] = existing.docs[0].id
    continue
  }
  // PHOTOS_DIR (optional, for testing): read <key>.jpg from a local folder instead of the CDN.
  let source: Buffer
  if (process.env.PHOTOS_DIR) {
    source = await import('fs').then((fs) => fs.readFileSync(`${process.env.PHOTOS_DIR}/${key}.jpg`))
  } else {
    const res = await fetch(CDN + p.file)
    if (!res.ok) {
      log(`skipped ${key}: download failed (${res.status})`)
      continue
    }
    source = Buffer.from(await res.arrayBuffer())
  }
  const data = await sharp(source).resize({ width: 1600, withoutEnlargement: true }).jpeg({ quality: 82 }).toBuffer()
  const doc = await payload.create({ collection: 'media', data: { alt: p.alt }, file: { data, mimetype: 'image/jpeg', name, size: data.length } })
  ids[key] = doc.id
  log(`uploaded ${name}`)
}

type Item = { title?: string; image?: unknown }
/** Fill the image of items whose title matches, only where no image is set yet. */
const fill = <T extends Item>(items: T[] | null | undefined, byTitle: Record<string, Key>) => {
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

// Home page
const home = await payload.findGlobal({ slug: 'home', depth: 0 })
let homeChanged = fill(home.concerns?.items, {
  'A widening parting': 'parting',
  'A high or receding hairline': 'hairline',
  'Traction hair loss': 'traction',
  'After pregnancy or hormones': 'postpartum',
  'Thinning crown': 'crown',
  'Thin or over-plucked eyebrows': 'eyebrow',
})
homeChanged = fill(home.why?.items, { 'Private and hijab-friendly': 'room' }) || homeChanged
if (homeChanged) {
  await payload.updateGlobal({ slug: 'home', data: { concerns: home.concerns, why: home.why } })
  log('home page photos placed')
}

// About page
const about = await payload.findGlobal({ slug: 'about', depth: 0 })
if (about.story && !about.story.image && ids.room) {
  await payload.updateGlobal({ slug: 'about', data: { story: { ...about.story, image: ids.room } } })
  log('about page photos placed')
}

// Contact page
const contact = await payload.findGlobal({ slug: 'contact', depth: 0 })
if (contact.booking && !contact.booking.asideImage && ids.room) {
  await payload.updateGlobal({ slug: 'contact', data: { booking: { ...contact.booking, asideImage: ids.room } } })
  log('contact page photo placed')
}

// Treatment page
const t = (await payload.find({ collection: 'treatments', where: { slug: { equals: 'female-hair-transplant' } }, limit: 1, depth: 0 })).docs[0]
if (t) {
  const fitsChanged = fill(t.fits?.items, { 'High forehead': 'hairline', 'Traction loss': 'traction' })
  const cardChanged = !t.cardImage && !!ids.room
  if (fitsChanged || cardChanged) {
    await payload.update({ collection: 'treatments', id: t.id, data: { fits: t.fits, ...(cardChanged ? { cardImage: ids.room } : {}) } })
    log('treatment page photos placed')
  }
}

// Journal article cover
const post = (await payload.find({ collection: 'posts', where: { slug: { equals: 'why-women-lose-hair' } }, limit: 1, depth: 0 })).docs[0]
if (post && !post.cover && ids.parting) {
  await payload.update({ collection: 'posts', id: post.id, data: { cover: ids.parting } })
  log('article cover placed')
}

log('done')
process.exit(0)
