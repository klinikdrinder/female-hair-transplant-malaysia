import { postgresAdapter } from '@payloadcms/db-postgres'
import { lexicalEditor } from '@payloadcms/richtext-lexical'
import { seoPlugin } from '@payloadcms/plugin-seo'
import { vercelBlobStorage } from '@payloadcms/storage-vercel-blob'
import path from 'path'
import { buildConfig } from 'payload'
import { fileURLToPath } from 'url'
import sharp from 'sharp'

import { Users } from './collections/Users'
import { Media } from './collections/Media'
import { Awards, Enquiries, Posts, Team, Treatments } from './collections/Content'
import { Settings } from './globals/Settings'
import { AboutPage, ContactPage, HomePage, JournalPage } from './globals/Pages'
import { migrations } from './migrations'
import { SUPABASE_ROOT_CA } from './certs/supabase-ca'

const filename = fileURLToPath(import.meta.url)
const dirname = path.dirname(filename)

// Supabase on Vercel provides POSTGRES_URL; DATABASE_URL overrides it.
const connectionString = process.env.DATABASE_URL || process.env.POSTGRES_URL || ''

// Images go to Vercel Blob when the project has a Blob store connected; otherwise to local disk (development only).
const useBlob = Boolean(process.env.BLOB_READ_WRITE_TOKEN)

export default buildConfig({
  serverURL: process.env.NEXT_PUBLIC_SERVER_URL || '',
  admin: {
    user: Users.slug,
    avatar: 'default',
    meta: { titleSuffix: ' — Website CMS', icons: [{ rel: 'icon', type: 'image/svg+xml', url: '/icon.svg' }] },
    components: {
      graphics: {
        Icon: '/components/admin/Graphics#AdminIcon',
        Logo: '/components/admin/Graphics#AdminLogo',
      },
      Nav: '/components/admin/Sidebar#Sidebar',
      views: {
        dashboard: { Component: '/components/admin/Dashboard#AdminDashboard' },
      },
    },
    importMap: { baseDir: path.resolve(dirname) },
  },
  collections: [Treatments, Posts, Team, Awards, Enquiries, Media, Users],
  globals: [Settings, HomePage, AboutPage, ContactPage, JournalPage],
  editor: lexicalEditor(),
  secret: process.env.PAYLOAD_SECRET || '',
  typescript: { outputFile: path.resolve(dirname, 'payload-types.ts') },
  db: postgresAdapter({
    // All CMS tables live in their own Postgres schema, apart from anything else in the database.
    schemaName: process.env.DATABASE_SCHEMA || 'fht_cms',
    pool: {
      connectionString,
      // Encrypted and verified for Supabase (its root certificate is built in); plain for a local database.
      ...(/supabase\.(com|co)/.test(connectionString)
        ? { ssl: { ca: process.env.DATABASE_CA_CERT?.replace(/\\n/g, '\n') || SUPABASE_ROOT_CA } }
        : {}),
    },
    prodMigrations: migrations,
    // Schema changes only through migrations (npm run payload migrate:create), never auto-pushed.
    push: false,
    // Never try to create databases: the database and schema are prepared by an admin.
    disableCreateDatabase: true,
  }),
  sharp,
  plugins: [
    seoPlugin({
      collections: ['treatments', 'posts'],
      globals: ['home', 'about', 'contact', 'journal'],
      uploadsCollection: 'media',
      tabbedUI: true,
      generateTitle: ({ doc }) => `${(doc as { title?: string })?.title ?? ''} | Female Hair Transplant Malaysia`,
      generateDescription: ({ doc }) => String((doc as { excerpt?: string; intro?: string })?.excerpt ?? (doc as { intro?: string })?.intro ?? ''),
    }),
    vercelBlobStorage({
      enabled: useBlob,
      // Keep the storage columns in the database schema even when Blob is off (local), so migrations match production.
      alwaysInsertFields: true,
      // Photos are public anyway: serve them straight from Blob's CDN instead of through the site.
      collections: { media: { prefix: 'fht-media', disablePayloadAccessControl: true } },
      token: process.env.BLOB_READ_WRITE_TOKEN || '',
    }),
  ],
})
