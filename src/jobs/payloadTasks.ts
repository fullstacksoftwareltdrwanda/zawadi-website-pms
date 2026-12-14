import type { TaskConfig } from 'payload'

export const mediaProcessTask: TaskConfig<any> = {
  slug: 'mediaProcess',
  inputSchema: [{ name: 'mediaId', type: 'text', required: true }],
  handler: async ({ input, req }) => {
    const doc = await req.payload
      .findByID({ collection: 'media', id: (input as any).mediaId, overrideAccess: true })
      .catch(() => null)
    if (doc) {
      const { runMediaProcessForDoc } = await import('./runners')
      await runMediaProcessForDoc(req.payload, doc)
    }
    return { output: { ok: true } }
  },
}

export const mediaRebuildAllTask: TaskConfig<any> = {
  slug: 'mediaRebuildAll',
  handler: async ({ req }) => {
    const { runMediaRebuildAll } = await import('./runners')
    const output = await runMediaRebuildAll(req.payload)
    return { output }
  },
}

export const rateRecalculateTask: TaskConfig<any> = {
  slug: 'rateRecalculate',
  handler: async ({ req }) => {
    const { runRateRecalculate } = await import('./runners')
    const output = await runRateRecalculate(req.payload)
    return { output }
  },
}

export const campaignSendTask: TaskConfig<any> = {
  slug: 'campaignSend',
  inputSchema: [{ name: 'campaignId', type: 'text', required: true }],
  handler: async ({ input, req }) => {
    const { runCampaignSend } = await import('./runners')
    const output = await runCampaignSend(req.payload, (input as any).campaignId)
    return { output }
  },
}

export const dailyMaintenanceTask: TaskConfig<any> = {
  slug: 'dailyMaintenance',
  handler: async ({ req }) => {
    const { runDailyDigest, runLeasesReminders, runLeasesSyncStatus, runRetentionPrunes } =
      await import('./runners')
    await runLeasesSyncStatus(req.payload)
    await runLeasesReminders(req.payload)
    await runDailyDigest(req.payload)
    const pruned = await runRetentionPrunes(req.payload)
    return { output: pruned }
  },
}

export const allPayloadTasks: TaskConfig<any>[] = [
  mediaProcessTask,
  mediaRebuildAllTask,
  rateRecalculateTask,
  campaignSendTask,
  dailyMaintenanceTask,
]
