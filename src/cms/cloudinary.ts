import { cloudStoragePlugin } from '@payloadcms/plugin-cloud-storage'
import type { Adapter } from '@payloadcms/plugin-cloud-storage/types'
import { v2 as cloudinary } from 'cloudinary'
import { APIError } from 'payload'
import { Readable } from 'node:stream'
import { createReadStream } from 'node:fs'
import sharp from 'sharp'

const cloudName = process.env.CLOUDINARY_CLOUD_NAME
const apiKey = process.env.CLOUDINARY_API_KEY
const apiSecret = process.env.CLOUDINARY_API_SECRET
const enabled = !!(cloudName && apiKey && apiSecret)
if (enabled) cloudinary.config({ cloud_name: cloudName, api_key: apiKey, api_secret: apiSecret, secure: true })

function publicId(filename: string) {
  return 'vivek-jyoti/' + Buffer.from(filename).toString('base64url')
}

export function cloudImage(filename: string, width?: number) {
  return cloudinary.url(publicId(filename), {
    secure: true, sign_url: false, transformation: width
      ? [{ width, crop: 'limit', quality: 'auto', fetch_format: 'auto' }]
      : [{ quality: 'auto', fetch_format: 'auto' }],
  })
}

const adapter: Adapter = () => ({
  name: 'cloudinary',
  generateURL: ({ filename }) => cloudImage(filename),
  handleUpload: async ({ file }) => {
    const input = file.tempFilePath ? createReadStream(file.tempFilePath) : Readable.from(file.buffer)
    const image = input.pipe(sharp({ limitInputPixels: 40000000 }).rotate().resize({ width: 2400, height: 2400, fit: 'inside', withoutEnlargement: true }).webp({ quality: 87 }))
    await new Promise<void>((resolve, reject) => {
      const upload = cloudinary.uploader.upload_stream({ public_id: publicId(file.filename), resource_type: 'image', overwrite: false }, (error, result) => {
        if (error || !result) reject(new APIError('Media storage could not complete the upload.', 502))
        else resolve()
      })
      input.on('error', reject)
      image.on('error', () => { upload.destroy(); reject(new APIError('Upload a valid supported image.', 400)) })
      image.pipe(upload)
    })
  },
  handleDelete: async ({ filename }) => { await cloudinary.uploader.destroy(publicId(filename)) },
  staticHandler: async (_req, { params }) => Response.redirect(cloudImage(params.filename), 302),
})

export const mediaStorage = cloudStoragePlugin({
  enabled,
  alwaysInsertFields: true,
  collections: { media: { adapter: enabled ? adapter : null, disablePayloadAccessControl: true } },
})
