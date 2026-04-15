import { MetadataRoute } from 'next'

export default function robots(): MetadataRoute.Robots {
    const baseUrl = 'https://pragma.investments' // Official domain

    return {
        rules: [
            {
                userAgent: '*',
                allow: '/',
                disallow: [
                    '/api/',
                    '/auth/',
                    '/dashboard/',
                    '/admin/',
                    '/dashmock/',
                    '/shared/',
                ],
            },
        ],
        sitemap: `${baseUrl}/sitemap.xml`,
    }
}
