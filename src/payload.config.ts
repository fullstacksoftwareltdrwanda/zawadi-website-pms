import path from 'path'
import { fileURLToPath } from 'url'
import { buildConfig } from 'payload'
import { postgresAdapter } from '@payloadcms/db-postgres'
import { lexicalEditor } from '@payloadcms/richtext-lexical'

import { Users } from './collections/Users'
import { Media } from './collections/Media'
import { Locations } from './collections/Locations'
import { Features } from './collections/Features'
import { Properties } from './collections/Properties'
import { Developments } from './collections/Developments'
import { Posts } from './collections/Posts'
import { Faqs } from './collections/Faqs'
import { Pages } from './collections/Pages'
import { Services } from './collections/Services'
import { TeamMembers } from './collections/TeamMembers'
import { Testimonials } from './collections/Testimonials'
import { Intents } from './collections/Intents'
import { Inquiries } from './collections/Inquiries'
import { Subscribers } from './collections/Subscribers'
import { Campaigns } from './collections/Campaigns'
import { Visits } from './collections/Visits'
import { Notifications } from './collections/Notifications'
import { AuditLogs } from './collections/AuditLogs'
import { Owners, Tenants, Units, Leases, Maintenance, Documents } from './collections/PMS'

import { Settings } from './globals/Settings'
import { Navigation } from './globals/Navigation'
import { allPayloadTasks } from './jobs/payloadTasks'

const filename = fileURLToPath(import.meta.url)
const dirname = path.dirname(filename)

export default buildConfig({
  routes: {
    admin: '/zawa/admin',
  },
  graphQL: {
    disable: true,
  },
  admin: {
    user: Users.slug,
    importMap: {
      baseDir: path.resolve(dirname),
    },
    components: {
      Nav: '/components/admin/AdminNav',
      actions: ['/components/admin/AdminHeaderAction'],
      graphics: {
        Icon: '/components/admin/AdminIcon',
        Logo: '/components/admin/AdminLogo',
      },
      views: {
        dashboard: {
          Component: '/components/admin/Dashboard',
        },
        propertiesList: {
          path: '/properties',
          exact: true,
          Component: '/components/admin/AdminPropertiesView',
        },
        propertiesNew: {
          path: '/properties/new',
          exact: true,
          Component: '/components/admin/AdminPropertyFormView',
        },
        propertiesEdit: {
          path: '/properties/edit',
          exact: true,
          Component: '/components/admin/AdminPropertyFormView',
        },
        blogList: {
          path: '/blog',
          exact: true,
          Component: '/components/admin/AdminBlogView',
        },
        blogNew: {
          path: '/blog/new',
          exact: true,
          Component: '/components/admin/AdminBlogFormView',
        },
        blogEdit: {
          path: '/blog/edit',
          exact: true,
          Component: '/components/admin/AdminBlogFormView',
        },
        faqsManager: {
          path: '/faqs',
          exact: true,
          Component: '/components/admin/AdminFaqsView',
        },
        featuresManager: {
          path: '/features',
          exact: true,
          Component: '/components/admin/AdminFeaturesView',
        },
        draftsList: {
          path: '/drafts',
          exact: true,
          Component: '/components/admin/AdminDraftsView',
        },
        developmentsList: {
          path: '/developments',
          exact: true,
          Component: '/components/admin/AdminDevelopmentsView',
        },
        developmentsNew: {
          path: '/developments/new',
          exact: true,
          Component: '/components/admin/AdminDevelopmentFormView',
        },
        developmentsEdit: {
          path: '/developments/edit',
          exact: true,
          Component: '/components/admin/AdminDevelopmentFormView',
        },
        teamManager: {
          path: '/team',
          exact: true,
          Component: '/components/admin/AdminTeamView',
        },
        testimonialsManager: {
          path: '/testimonials',
          exact: true,
          Component: '/components/admin/AdminTestimonialsView',
        },
        pagesManager: {
          path: '/pages',
          exact: true,
          Component: '/components/admin/AdminPagesView',
        },
        reports: {
          path: '/reports',
          exact: true,
          Component: '/components/admin/AdminReportsView',
        },
      },
    },
    meta: {
      titleSuffix: ' · ZAWADI HOMES',
      icons: [
        {
          rel: 'icon',
          type: 'image/svg+xml',
          url: '/brand/icon.svg',
        },
      ],
    },
  },
  localization: {
    locales: ['en', 'fr'],
    defaultLocale: 'en',
    fallback: true,
  },
  collections: [
    // 1. Properties (most frequent daily actions)
    Properties,
    Developments,
    Features,
    Locations,
    // 2. Website Content
    Pages,
    Posts,
    Faqs,
    Media,
    Services,
    TeamMembers,
    Testimonials,
    // 3. Customer Requests & Newsletters
    Intents,
    Inquiries,
    Subscribers,
    Campaigns,
    Notifications,
    // 4. Property Management (Private PMS)
    Owners,
    Tenants,
    Units,
    Leases,
    Maintenance,
    Documents,
    // 5. Settings & Logs
    Users,
    Visits,
    AuditLogs,
  ],
  globals: [Settings, Navigation],
  jobs: {
    tasks: allPayloadTasks,
  },
  editor: lexicalEditor(),
  secret:
    process.env.PAYLOAD_SECRET ||
    'e4d29a5c68f18471b0b429d2bce376b3f71c4c92da104b28f731a5e182390145',
  typescript: {
    outputFile: path.resolve(dirname, 'payload-types.ts'),
  },
  db: postgresAdapter({
    push: process.env.PAYLOAD_DB_PUSH === 'true',
    pool: {
      connectionString:
        process.env.DATABASE_URL ||
        'postgres://zawa:zawa_secure_pass@127.0.0.1:5432/zawa_prod',
      max: 15,
    },
  }),
})
