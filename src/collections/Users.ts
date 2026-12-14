import type { CollectionConfig } from 'payload'
import { APIError } from 'payload'
import crypto from 'node:crypto'
import { isAdmin, throwValidationError } from '@/lib/access'
import { writeAuditLog } from '@/lib/audit'
import { parseAdminRecipients, sendEmail } from '@/lib/email'

function hashSecretValue(value: string): string {
  const secret =
    process.env.PAYLOAD_SECRET ||
    'e4d29a5c68f18471b0b429d2bce376b3f71c4c92da104b28f731a5e182390145'
  return crypto.createHmac('sha256', secret).update(value).digest('hex')
}

export const Users: CollectionConfig = {
  slug: 'users',
  labels: {
    singular: 'Admin Account',
    plural: 'Admin Account',
  },
  auth: {
    tokenExpiration: 28800, // 8 hours
    maxLoginAttempts: 5,
    lockTime: 900000, // 15 minutes
  },
  admin: {
    useAsTitle: 'name',
    group: 'Settings',
    description: 'Update your display name, sign-in email, profile photo, or password.',
  },
  access: {
    admin: ({ req }) => Boolean(req.user),
    create: async ({ req }) => {
      if (process.env.NODE_ENV === 'production') {
        const users = await req.payload.find({
          collection: 'users',
          limit: 1,
          overrideAccess: true,
        })
        return users.totalDocs === 0
      }
      if (!req.user) {
        const users = await req.payload.find({
          collection: 'users',
          limit: 1,
          overrideAccess: true,
        })
        return users.totalDocs === 0
      }
      return isAdmin({ req })
    },
    read: ({ req }) => {
      if (!req.user) return false
      if ((req.user as any).mustChangePassword) {
        return { id: { equals: req.user.id } }
      }
      return true
    },
    update: ({ req }) => {
      if (!req.user) return false
      if ((req.user as any).mustChangePassword) {
        return { id: { equals: req.user.id } }
      }
      return true
    },
    delete: () => false,
  },
  hooks: {
    beforeValidate: [
      ({ data, req }) => {
        if (!data) return data
        if (typeof data.password === 'string' && data.password.length > 0) {
          if (data.password.length < 8) {
            throwValidationError(
              'users',
              'password',
              'Password must be at least 8 characters long.',
              req
            )
          }
        }
        return data
      },
    ],
    beforeChange: [
      async ({ data, originalDoc, req, operation, context }) => {
        if (!data) return data

        // Enforce single admin account in production
        if (operation === 'create' && process.env.NODE_ENV === 'production') {
          const existing = await req.payload.count({
            collection: 'users',
            overrideAccess: true,
          })
          if (existing.totalDocs > 0) {
            throw new APIError('Only one admin account is permitted in production.', 403)
          }
        }

        // Prevent password reuse & clear mustChangePassword only when password is changed
        if (typeof data.password === 'string' && data.password.length > 0) {
          const newDigest = hashSecretValue(data.password)
          if (
            !context?.forcePasswordReset &&
            originalDoc?.passwordDigestHistory &&
            originalDoc.passwordDigestHistory === newDigest
          ) {
            throwValidationError(
              'users',
              'password',
              'New password cannot match your previous password.',
              req
            )
          }
          data.passwordDigestHistory = newDigest

          // If not forced via SSH recovery script, changing password satisfies requirement
          if (!context?.forcePasswordReset) {
            data.mustChangePassword = false
          }
        } else if (
          operation === 'update' &&
          originalDoc?.mustChangePassword &&
          data.mustChangePassword === false &&
          !context?.allowClearFlag
        ) {
          throwValidationError(
            'users',
            'mustChangePassword',
            'You must set a new password of at least 8 characters first.',
            req
          )
        }

        return data
      },
    ],
    afterChange: [
      async ({ doc, previousDoc, req, operation }) => {
        if (operation === 'update' && previousDoc && doc.email !== previousDoc.email) {
          await sendEmail({
            to: [doc.email, ...parseAdminRecipients(null)],
            subject: 'ZAWADI HOMES · Admin email updated',
            html: `<p>The ZAWADI HOMES Control Room login email was changed to <strong>${doc.email}</strong>.</p>`,
            text: `The ZAWADI HOMES Control Room login email was changed to ${doc.email}.`,
          }).catch(() => {})
        }

        await writeAuditLog({
          payload: req.payload,
          req,
          actorId: req.user?.id || doc.id,
          action: operation === 'create' ? 'create' : 'update',
          collection: 'users',
          documentId: doc.id,
          summary: `${operation === 'create' ? 'Created' : 'Updated'} admin account ${doc.email}`,
        })
      },
    ],
    afterLogin: [
      async ({ user, req }) => {
        await writeAuditLog({
          payload: req.payload,
          req,
          actorId: user.id,
          action: 'login',
          collection: 'users',
          documentId: user.id,
          summary: `Owner ${user.email} signed in to the control room.`,
        })
      },
    ],
  },
  fields: [
    {
      name: 'name',
      type: 'text',
      required: true,
    },
    {
      name: 'avatar',
      type: 'upload',
      relationTo: 'media',
      required: false,
    },
    {
      name: 'mustChangePassword',
      type: 'checkbox',
      defaultValue: false,
      admin: {
        description:
          'When enabled, you must set a new password of at least 8 characters before accessing other sections.',
      },
    },
    {
      name: 'passwordDigestHistory',
      type: 'text',
      hidden: true,
      access: {
        read: () => false,
        update: () => false,
      },
    },
  ],
}
