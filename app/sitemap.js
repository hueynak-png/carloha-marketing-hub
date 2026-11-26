import { getVehicleMaterials, groupByVehicle, slugify } from "../lib/data";

// Next.js App Router sitemap convention — auto-discovered at /sitemap.xml
const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://carloha-marketing-hub.vercel.app';

export default async function sitemap() {
  const staticRoutes = [
    { path: '', changeFrequency: 'weekly', priority: 1.0 },
    { path: '/carloha', changeFrequency: 'weekly', priority: 0.95 },
    { path: '/chery', changeFrequency: 'weekly', priority: 0.95 },
    { path: '/liauto', changeFrequency: 'weekly', priority: 0.95 },
    { path: '/saved', changeFrequency: 'weekly', priority: 0.7 },
    { path: '/vehicles', changeFrequency: 'weekly', priority: 0.85 },
    { path: '/general', changeFrequency: 'weekly', priority: 0.8 },
    { path: '/request', changeFrequency: 'monthly', priority: 0.7 },
    { path: '/guidelines', changeFrequency: 'monthly', priority: 0.7 },
    { path: '/updates', changeFrequency: 'weekly', priority: 0.8 },
  ];

  const vehicleMaterials = await getVehicleMaterials();
  const vehicleRoutes = groupByVehicle(vehicleMaterials).map(v => ({
    path: `/vehicles/${slugify(v.vehicle)}`,
    changeFrequency: 'weekly',
    priority: 0.8,
  }));

  return [...staticRoutes, ...vehicleRoutes].map(({ path, changeFrequency, priority }) => ({
    url: `${baseUrl}${path}`,
    lastModified: new Date(),
    changeFrequency,
    priority,
    alternates: {
      languages: {
        en: `${baseUrl}${path}`,
        'zh-CN': `${baseUrl}${path}`,
      },
    },
  }));
}
