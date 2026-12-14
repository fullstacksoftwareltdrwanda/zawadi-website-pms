import 'dotenv/config'
import { getPayload } from 'payload'
import config from '../src/payload.config'
import crypto from 'node:crypto'

async function recoverAdmin() {
  const payload = await getPayload({ config })
  const adminEmail = process.env.INITIAL_ADMIN_EMAIL || 'admin@zawa.rw'

  const tempPassword = 'ZH_' + crypto.randomBytes(10).toString('hex') + '!Temp'

  const users = await payload.find({
    collection: 'users',
    where: { email: { equals: adminEmail } },
    overrideAccess: true,
  })

  if (users.totalDocs === 0) {
    console.error(`Error: Admin account ${adminEmail} not found.`)
    process.exit(1)
  }

  const user = users.docs[0]

  await payload.update({
    collection: 'users',
    id: user.id,
    overrideAccess: true,
    context: { forcePasswordReset: true },
    data: {
      password: tempPassword,
      mustChangePassword: true,
    },
  })

  await payload.create({
    collection: 'audit-logs',
    overrideAccess: true,
    data: {
      actor: user.id,
      action: 'update',
      collection: 'users',
      documentId: String(user.id),
      summary:
        'Admin password recovered via recovery script over SSH. Account set to mustChangePassword=true.',
    },
  })

  console.log('--- ADMIN RECOVERY SUCCESSFUL ---')
  console.log(`Account: ${adminEmail}`)
  console.log(`Temporary Password: ${tempPassword}`)
  console.log('Action: Password must be changed at next login (min 8 chars).')
  console.log('---------------------------------')
  process.exit(0)
}

recoverAdmin().catch((err) => {
  console.error(err)
  process.exit(1)
})
