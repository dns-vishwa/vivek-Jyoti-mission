import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { postgresAdapter } from '@payloadcms/db-postgres'
import { lexicalEditor } from '@payloadcms/richtext-lexical'
import { buildConfig } from 'payload'
import sharp from 'sharp'
import { collections } from './cms/collections'
import { phaseTwoCollections, phaseTwoGlobals } from './cms/phase-two'
import { globals } from './cms/globals'
import { cmsEmail } from './cms/email'
import { mediaStorage } from './cms/cloudinary'

const dirname = path.dirname(fileURLToPath(import.meta.url))

export default buildConfig({
  secret: process.env.PAYLOAD_SECRET ?? '',
  serverURL: process.env.SITE_URL,
  admin: {
    user: 'users',
    importMap: { baseDir: dirname },
    meta: { titleSuffix: ' · Vivek Jyoti Mission' },
    components: { beforeDashboard: ['@/cms/Dashboard#Dashboard'] },
  },
  csrf: process.env.SITE_URL ? [process.env.SITE_URL] : [],
  collections: [...collections, ...phaseTwoCollections], globals: [...globals, ...phaseTwoGlobals],
  editor: lexicalEditor(),
  email: cmsEmail,
  db: postgresAdapter({ pool: { connectionString: process.env.DATABASE_URL, max: 8 }, push: false, migrationDir: path.resolve(dirname, 'migrations') }),
  upload: { limits: { fileSize: 10 * 1024 * 1024 }, abortOnLimit: true },
  sharp,
  plugins: [mediaStorage],
  graphQL: { disable: true },
  typescript: { outputFile: path.resolve(dirname, 'payload-types.ts') },
})
