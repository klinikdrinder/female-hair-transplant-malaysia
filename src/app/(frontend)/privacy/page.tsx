import type { Metadata } from 'next'
import { RichText } from '@payloadcms/richtext-lexical/react'
import { getSettings } from '@/lib/cms'
import { buildMetadata } from '@/lib/seo'

export async function generateMetadata(): Promise<Metadata> {
  return buildMetadata(null, { title: 'Privacy notice' }, '/privacy')
}

export default async function PrivacyPage() {
  const s = await getSettings()
  return (
    <section className="wrap section" style={{ maxWidth: 860, paddingTop: 72 }}>
      <h1 className="display" style={{ fontSize: 48, marginBottom: 32 }}>Privacy notice</h1>
      <div className="prose">
        {s.privacyNotice ? <RichText data={s.privacyNotice} disableContainer /> : <p>Our privacy notice will be published here shortly.</p>}
      </div>
    </section>
  )
}
