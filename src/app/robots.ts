import { MetadataRoute } from 'next'

export default function robots(): MetadataRoute.Robots {
    const baseUrl = 'https://pragma-capital.com' // Replace with actual production domain

    return {
        rules: {
            userAgent: '*',
            allow: '/',
            disallow: ['/api/', '/auth/', '/dashboard/'],
        },
        sitemap: `${baseUrl}/sitemap.xml`,
    }
}
