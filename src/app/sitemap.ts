import type { MetadataRoute } from 'next'
import { SITE_URL } from '../lib/site'

// Priority weights which pages to crawl/index more eagerly. The service
// pages named in current keyword targets (psihologs, montesori, smilšu
// terapija, logopēds) rank above general pages like /specialisti or /cenas.
const routes: Array<{ path: string; priority: number }> = [
  { path: '', priority: 1 },
  { path: '/psihologi', priority: 0.9 },
  { path: '/montesori-skolina', priority: 0.9 },
  { path: '/smilsu-terapija', priority: 0.9 },
  { path: '/logopedi', priority: 0.9 },
  { path: '/specialisti', priority: 0.8 },
  { path: '/specialais-pedagogs', priority: 0.8 },
  { path: '/cenas', priority: 0.8 },
  { path: '/galerija', priority: 0.6 },
]

export default function sitemap(): MetadataRoute.Sitemap {
  return routes.map(({ path, priority }) => ({
    url: `${SITE_URL}${path}`,
    lastModified: new Date(),
    changeFrequency: 'monthly',
    priority,
  }))
}
