import { postgresAdapter } from '@payloadcms/db-postgres'
import { lexicalEditor } from '@payloadcms/richtext-lexical'
import { vercelBlobStorage } from '@payloadcms/storage-vercel-blob'
import path from 'path'
import { buildConfig, type Plugin } from 'payload'
import { fileURLToPath } from 'url'
import sharp from 'sharp'

import { Users } from './collections/Users'
import { Media } from './collections/Media'
import { Services } from './collections/Services'
import { PricingItems } from './collections/PricingItems'
import { Bookings } from './collections/Bookings'
import { Specialists } from './collections/Specialists'
import { SiteSettings } from './globals/SiteSettings'
import { HomePage } from './globals/HomePage'
import { AboutPage } from './globals/AboutPage'
import { ServicesPage } from './globals/ServicesPage'
import { ContactPage } from './globals/ContactPage'
import { PricingPage } from './globals/PricingPage'
import { SpecialistsPage } from './globals/SpecialistsPage'
import { GalleryPage } from './globals/GalleryPage'

const filename = fileURLToPath(import.meta.url)
const dirname = path.dirname(filename)

// Supabase Postgres presents a certificate chain issued by its own CA, which
// isn't in Node's default trusted root store — verify against it explicitly
// rather than disabling verification. Read from an env var (not a file path)
// since Next's serverless bundling doesn't preserve relative file layout.
// Absent locally (embedded Postgres uses no TLS).
const dbSSL = process.env.DATABASE_CA_CERT
  ? { ca: process.env.DATABASE_CA_CERT, rejectUnauthorized: true }
  : undefined

// Only register Vercel Blob storage when a real token is configured (e.g. in
// production/deployment). Locally, without BLOB_READ_WRITE_TOKEN, Payload
// falls back to its default local-disk upload storage for the Media collection.
const plugins: Plugin[] = []
if (process.env.BLOB_READ_WRITE_TOKEN) {
  plugins.push(
    vercelBlobStorage({
      collections: {
        media: true,
      },
      token: process.env.BLOB_READ_WRITE_TOKEN,
    }),
  )
}

export default buildConfig({
  admin: {
    user: Users.slug,
    importMap: {
      baseDir: path.resolve(dirname),
    },
  },
  collections: [Users, Media, Services, PricingItems, Bookings, Specialists],
  globals: [SiteSettings, HomePage, AboutPage, ServicesPage, ContactPage, PricingPage, SpecialistsPage, GalleryPage],
  localization: {
    locales: ['lv', 'en'],
    defaultLocale: 'lv',
    fallback: true,
  },
  editor: lexicalEditor(),
  secret: process.env.PAYLOAD_SECRET || '',
  typescript: {
    outputFile: path.resolve(dirname, 'payload-types.ts'),
  },
  db: postgresAdapter({
    pool: {
      connectionString: process.env.DATABASE_URL || '',
      ssl: dbSSL,
    },
  }),
  sharp,
  plugins,
})
