import { defineRouting } from 'next-intl/routing'
import { createNavigation } from 'next-intl/navigation'

export const routing = defineRouting({
  locales: ['en', 'fr'],
  defaultLocale: 'en',
  localePrefix: 'as-needed',
  pathnames: {
    '/': '/',
    '/properties': {
      en: '/properties',
      fr: '/biens',
    },
    '/properties/[slug]': {
      en: '/properties/[slug]',
      fr: '/biens/[slug]',
    },
    '/developments': {
      en: '/developments',
      fr: '/developpements',
    },
    '/developments/[slug]': {
      en: '/developments/[slug]',
      fr: '/developpements/[slug]',
    },
    '/services': {
      en: '/services',
      fr: '/services',
    },
    '/services/[slug]': {
      en: '/services/[slug]',
      fr: '/services/[slug]',
    },
    '/blog': {
      en: '/blog',
      fr: '/blog',
    },
    '/blog/[slug]': {
      en: '/blog/[slug]',
      fr: '/blog/[slug]',
    },
    '/faqs': {
      en: '/faqs',
      fr: '/faq',
    },
    '/about': {
      en: '/about',
      fr: '/a-propos',
    },
    '/contact': {
      en: '/contact',
      fr: '/contact',
    },
    '/fees': {
      en: '/fees',
      fr: '/frais',
    },
    '/privacy': {
      en: '/privacy',
      fr: '/confidentialite',
    },
    '/terms': {
      en: '/terms',
      fr: '/conditions',
    },
    '/newsletter/confirmed': {
      en: '/newsletter/confirmed',
      fr: '/newsletter/confirme',
    },
    '/newsletter/unsubscribed': {
      en: '/newsletter/unsubscribed',
      fr: '/newsletter/desinscrit',
    },
    '/[slug]': '/[slug]',
  },
})

export const { Link, redirect, usePathname, useRouter, getPathname } = createNavigation(routing)
