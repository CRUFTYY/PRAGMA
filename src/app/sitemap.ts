import { MetadataRoute } from 'next'
import { posts } from './(marketing)/blog/[slug]/page'
import { comparativas } from './(marketing)/comparativas/[slug]/page'

export default function sitemap(): MetadataRoute.Sitemap {
    const baseUrl = 'https://pragma.investments'

    const blogEntries: MetadataRoute.Sitemap = Object.entries(posts).map(([slug, post]) => ({
        url: `${baseUrl}/blog/${slug}`,
        lastModified: new Date(post.dateISO),
        changeFrequency: 'monthly',
        priority: 0.8,
    }))

    const comparativaEntries: MetadataRoute.Sitemap = Object.entries(comparativas).map(([slug, data]) => ({
        url: `${baseUrl}/comparativas/${slug}`,
        lastModified: new Date(data.datePublished),
        changeFrequency: 'monthly',
        priority: 0.8,
    }))

    return [
        // ── Core ──────────────────────────────────────────────────────────────
        {
            url: baseUrl,
            lastModified: new Date(),
            changeFrequency: 'weekly',
            priority: 1.0,
        },
        {
            url: `${baseUrl}/pricing`,
            lastModified: new Date(),
            changeFrequency: 'monthly',
            priority: 0.9,
        },

        // ── Herramientas (free tools = great ranking signal) ──────────────────
        {
            url: `${baseUrl}/herramientas`,
            lastModified: new Date(),
            changeFrequency: 'monthly',
            priority: 0.8,
        },
        {
            url: `${baseUrl}/herramientas/calculadora-riesgo-portafolio`,
            lastModified: new Date(),
            changeFrequency: 'monthly',
            priority: 0.9,
        },
        {
            url: `${baseUrl}/herramientas/calculadora-arbitraje-cedears`,
            lastModified: new Date(),
            changeFrequency: 'monthly',
            priority: 0.9,
        },
        {
            url: `${baseUrl}/herramientas/calculadora-tipo-cambio-implicito`,
            lastModified: new Date(),
            changeFrequency: 'monthly',
            priority: 0.9,
        },
        {
            url: `${baseUrl}/herramientas/calculadora-rebalanceo-portafolio`,
            lastModified: new Date(),
            changeFrequency: 'monthly',
            priority: 0.9,
        },

        // ── Blog (auto-generated from posts data) ─────────────────────────────
        {
            url: `${baseUrl}/blog`,
            lastModified: new Date(),
            changeFrequency: 'weekly',
            priority: 0.9,
        },
        ...blogEntries,

        // ── Comparativas (auto-generated from comparativas data) ───────────────
        {
            url: `${baseUrl}/comparativas`,
            lastModified: new Date(),
            changeFrequency: 'monthly',
            priority: 0.8,
        },
        ...comparativaEntries,

        // ── Feature landing pages ──────────────────────────────────────────────
        {
            url: `${baseUrl}/valuacion`,
            lastModified: new Date(),
            changeFrequency: 'monthly',
            priority: 0.7,
        },
        {
            url: `${baseUrl}/bitacora`,
            lastModified: new Date(),
            changeFrequency: 'monthly',
            priority: 0.7,
        },
        {
            url: `${baseUrl}/simulador`,
            lastModified: new Date(),
            changeFrequency: 'monthly',
            priority: 0.7,
        },

        // ── Author (E-E-A-T signal) ────────────────────────────────────────────
        {
            url: `${baseUrl}/autor/elias-mateo`,
            lastModified: new Date(),
            changeFrequency: 'monthly',
            priority: 0.7,
        },

        // ── Support & engagement ───────────────────────────────────────────────
        {
            url: `${baseUrl}/faq`,
            lastModified: new Date(),
            changeFrequency: 'monthly',
            priority: 0.7,
        },
        {
            url: `${baseUrl}/contact`,
            lastModified: new Date(),
            changeFrequency: 'yearly',
            priority: 0.6,
        },
        {
            url: `${baseUrl}/manifiesto`,
            lastModified: new Date(),
            changeFrequency: 'yearly',
            priority: 0.5,
        },

        // ── Legal (must be indexed, low priority) ──────────────────────────────
        {
            url: `${baseUrl}/privacy`,
            lastModified: new Date(),
            changeFrequency: 'yearly',
            priority: 0.3,
        },
        {
            url: `${baseUrl}/terms`,
            lastModified: new Date(),
            changeFrequency: 'yearly',
            priority: 0.3,
        },
        {
            url: `${baseUrl}/refunds`,
            lastModified: new Date(),
            changeFrequency: 'yearly',
            priority: 0.2,
        },
        {
            url: `${baseUrl}/cookies`,
            lastModified: new Date(),
            changeFrequency: 'yearly',
            priority: 0.2,
        },
        {
            url: `${baseUrl}/legal-notice`,
            lastModified: new Date(),
            changeFrequency: 'yearly',
            priority: 0.2,
        },
    ]
}
