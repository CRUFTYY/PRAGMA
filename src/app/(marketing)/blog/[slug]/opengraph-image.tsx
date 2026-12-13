import { ImageResponse } from 'next/og'
import { posts } from '@/lib/blog-posts'

export const size = { width: 1200, height: 630 }
export const contentType = 'image/png'
export const runtime = 'edge'

const accentHex: Record<string, string> = {
    emerald: '#10b981',
    orange:  '#f97316',
    blue:    '#3b82f6',
    violet:  '#8b5cf6',
}

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
    const { slug } = await params
    const post   = posts[slug]
    const title  = post?.title    ?? 'PRAGMA.investments'
    const cat    = post?.category ?? 'Blog'
    const accent = accentHex[post?.accentColor ?? 'emerald'] ?? '#10b981'
    const fontSize = title.length > 70 ? 40 : title.length > 50 ? 46 : 54

    return new ImageResponse(
        (
            <div
                style={{
                    background: '#000000',
                    width: '100%',
                    height: '100%',
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'flex-end',
                    padding: '72px 80px',
                    position: 'relative',
                    fontFamily: 'system-ui, -apple-system, sans-serif',
                }}
            >
                {/* Ambient glow */}
                <div
                    style={{
                        position: 'absolute', top: '-120px', right: '80px',
                        width: '560px', height: '560px',
                        background: `radial-gradient(circle, ${accent}28 0%, transparent 68%)`,
                        borderRadius: '50%', display: 'flex',
                    }}
                />
                {/* Bottom accent bar */}
                <div
                    style={{
                        position: 'absolute', bottom: 0, left: 0, right: 0, height: '3px',
                        background: `linear-gradient(90deg, transparent 0%, ${accent} 25%, ${accent} 75%, transparent 100%)`,
                        display: 'flex',
                    }}
                />

                {/* Category */}
                <div
                    style={{
                        fontSize: 16, fontWeight: 600, color: accent,
                        marginBottom: 22, display: 'flex',
                        textTransform: 'uppercase', letterSpacing: '3px',
                    }}
                >
                    {cat}
                </div>

                {/* Title */}
                <div
                    style={{
                        fontSize, fontWeight: 900, color: '#ffffff',
                        lineHeight: 1.1, marginBottom: 44, display: 'flex',
                        flexWrap: 'wrap', maxWidth: 920,
                    }}
                >
                    {title}
                </div>

                {/* Brand */}
                <div style={{ display: 'flex', alignItems: 'baseline' }}>
                    <span style={{ fontSize: 22, fontWeight: 900, color: '#ffffff', letterSpacing: '-0.5px' }}>
                        PRAGMA
                    </span>
                    <span style={{ fontSize: 22, fontWeight: 900, color: '#a855f7', letterSpacing: '-0.5px' }}>
                        .investments
                    </span>
                </div>
            </div>
        ),
        { ...size },
    )
}
