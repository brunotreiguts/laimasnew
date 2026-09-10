import type { MetadataRoute } from 'next'
import { SITE_URL } from '../lib/site'

const routes = [
  '',
  '/specialisti',
  '/psihologi',
  '/smilsu-terapija',
  '/montesori-skolina',
  '/specialais-pedagogs',
  '/cenas',
]

export default function sitemap(): MetadataRoute.Sitemap {
  return routes.map((route) => ({
    url: `${SITE_URL}${route}`,
    lastModified: new Date(),
    changeFrequency: 'monthly',
    priority: route === '' ? 1 : 0.8,
  }))
}
