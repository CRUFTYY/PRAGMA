import { ArticlePageClient } from './article-page-client'
import type { Metadata } from 'next'

interface Props {
    params: Promise<{ uuid: string }>
    searchParams: Promise<{ src?: string; pub?: string; ts?: string; t?: string; thumb?: string }>
}

export async function generateMetadata({ searchParams }: Props): Promise<Metadata> {
    const sp = await searchParams
    const title = sp.t ? decodeURIComponent(sp.t) : 'Artículo'
    const publisher = sp.pub ? decodeURIComponent(sp.pub) : 'PRAGMA News'

    return {
        title: `${title} — ${publisher} | PRAGMA`,
        robots: { index: false, follow: false },
    }
}

export default async function ArticlePage({ params, searchParams }: Props) {
    const [{ uuid }, sp] = await Promise.all([params, searchParams])

    const articleUrl = sp.src ? decodeURIComponent(sp.src) : null
    const publisher  = sp.pub ? decodeURIComponent(sp.pub) : ''
    const title      = sp.t   ? decodeURIComponent(sp.t)   : ''
    // Server Component: Date.now() corre una vez por request
    // eslint-disable-next-line react-hooks/purity
    const timestamp  = sp.ts  ? parseInt(sp.ts, 10)         : Math.floor(Date.now() / 1000)
    const thumbnail  = sp.thumb ? decodeURIComponent(sp.thumb) : undefined

    if (!articleUrl) {
        return (
            <div className="flex items-center justify-center min-h-screen text-zinc-500 text-sm">
                URL de artículo no especificada.
            </div>
        )
    }

    return (
        <ArticlePageClient
            uuid={uuid}
            articleUrl={articleUrl}
            publisher={publisher}
            title={title}
            timestamp={timestamp}
            thumbnail={thumbnail}
        />
    )
}
