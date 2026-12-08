'use server'

import { getPayloadClient } from '@/lib/cms'

export type FormState = { ok: boolean; message: string } | null

const clip = (v: FormDataEntryValue | null, max: number) => String(v ?? '').trim().slice(0, max)

export async function submitEnquiry(_prev: FormState, form: FormData): Promise<FormState> {
  // Honeypot: real visitors never fill this hidden field.
  if (clip(form.get('company'), 100)) return { ok: true, message: 'Thank you. We will be in touch soon.' }

  const name = clip(form.get('name'), 120)
  const phone = clip(form.get('phone'), 40)
  const consent = form.get('consent') === 'on'
  if (!name || phone.replace(/\D/g, '').length < 8) {
    return { ok: false, message: 'Please enter your name and a valid WhatsApp number.' }
  }
  if (!consent) return { ok: false, message: 'Please tick the box to agree to be contacted.' }

  const email = clip(form.get('email'), 200)
  try {
    const payload = await getPayloadClient()
    await payload.create({
      collection: 'enquiries',
      data: {
        name,
        phone,
        email: /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ? email : undefined,
        concern: clip(form.get('concern'), 120),
        preferredDay: clip(form.get('day'), 40),
        preferredTime: clip(form.get('time'), 40),
        message: clip(form.get('message'), 2000),
        consent,
      },
    })
    return { ok: true, message: 'Thank you. A member of our team will contact you on WhatsApp soon.' }
  } catch {
    return { ok: false, message: 'Sorry, something went wrong. Please WhatsApp us instead.' }
  }
}
