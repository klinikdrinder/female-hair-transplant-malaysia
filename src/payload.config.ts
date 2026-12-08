import { postgresAdapter } from '@payloadcms/db-postgres'
import { lexicalEditor } from '@payloadcms/richtext-lexical'
import { seoPlugin } from '@payloadcms/plugin-seo'
import { s3Storage } from '@payloadcms/storage-s3'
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

const filename = fileURLToPath(import.meta.url)
const dirname = path.dirname(filename)

// Supabase on Vercel provides POSTGRES_URL; DATABASE_URL overrides it.
const connectionString = process.env.DATABASE_URL || process.env.POSTGRES_URL || ''

// Images go to Supabase Storage (S3-compatible) when these are set; otherwise to local disk (development only).
const useS3 = Boolean(process.env.S3_BUCKET)

export default buildConfig({
  serverURL: process.env.NEXT_PUBLIC_SERVER_URL || '',
  admin: {
    user: Users.slug,
    meta: { titleSuffix: ' — Website CMS' },
    importMap: { baseDir: path.resolve(dirname) },
  },
  collections: [Treatments, Posts, Team, Awards, Enquiries, Media, Users],
  globals: [Settings, HomePage, AboutPage, ContactPage, JournalPage],
  editor: lexicalEditor(),
  secret: process.env.PAYLOAD_SECRET || '',
  typescript: { outputFile: path.resolve(dirname, 'payload-types.ts') },
  db: postgresAdapter({
    pool: {
      connectionString,
      // Optional: Supabase's root certificate (Dashboard → Database → SSL), so the connection is verified against it.
      ...(process.env.DATABASE_CA_CERT ? { ssl: { ca: process.env.DATABASE_CA_CERT.replace(/\\n/g, '\n') } } : {}),
    },
    prodMigrations: migrations,
    // Schema changes only through migrations (npm run payload migrate:create), never auto-pushed.
    push: false,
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
    s3Storage({
      enabled: useS3,
      collections: { media: true },
      bucket: process.env.S3_BUCKET || '',
      config: {
        endpoint: process.env.S3_ENDPOINT,
        region: process.env.S3_REGION || 'ap-southeast-1',
        forcePathStyle: true,
        credentials: {
          accessKeyId: process.env.S3_ACCESS_KEY_ID || '',
          secretAccessKey: process.env.S3_SECRET_ACCESS_KEY || '',
        },
      },
    }),
  ],
})
