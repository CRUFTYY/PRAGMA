import { ImageResponse } from 'next/og'

export const alt = 'PRAGMA.investments — Gobernanza de Capital Sistémica'
export const size = { width: 1200, height: 630 }
export const contentType = 'image/png'

export default function Image() {
    return new ImageResponse(
        (
            <div
                style={{
                    background: '#000000',
                    width: '100%',
                    height: '100%',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    justifyContent: 'center',
                    padding: '80px',
                    position: 'relative',
                    fontFamily: 'system-ui, -apple-system, sans-serif',
                }}
            >
                {/* Background glow */}
                <div
                    style={{
                        position: 'absolute',
                        top: '-50px',
                        right: '150px',
                        width: '500px',
                        height: '500px',
                        background: 'radial-gradient(circle, rgba(168, 85, 247, 0.12) 0%, transparent 70%)',
                        borderRadius: '50%',
                        display: 'flex',
                    }}
                />
                {/* Brand name */}
                <div style={{ display: 'flex', alignItems: 'baseline', marginBottom: '28px' }}>
                    <span style={{ fontSize: '80px', fontWeight: 900, color: '#ffffff', letterSpacing: '-4px', lineHeight: 1 }}>
                        PRAGMA
                    </span>
                    <span style={{ fontSize: '80px', fontWeight: 900, color: '#a855f7', letterSpacing: '-4px', lineHeight: 1 }}>
                        .investments
                    </span>
                </div>
                {/* Divider */}
                <div style={{
                    width: '120px',
                    height: '2px',
                    background: 'linear-gradient(90deg, transparent, #a855f7, transparent)',
                    marginBottom: '28px',
                    display: 'flex',
                }} />
                {/* Tagline */}
                <div style={{
                    fontSize: '30px',
                    color: '#a1a1aa',
                    textAlign: 'center',
                    maxWidth: '760px',
                    lineHeight: 1.4,
                    fontWeight: 400,
                    display: 'flex',
                }}>
                    Gobernanza de Capital Sistémica
                </div>
                <div style={{
                    fontSize: '22px',
                    color: '#52525b',
                    marginTop: '14px',
                    textAlign: 'center',
                    display: 'flex',
                }}>
                    Inteligencia narrativa sobre tu dinero
                </div>
                {/* Bottom accent line */}
                <div style={{
                    position: 'absolute',
                    bottom: '0',
                    left: '0',
                    right: '0',
                    height: '3px',
                    background: 'linear-gradient(90deg, transparent 0%, #7c3aed 30%, #a855f7 50%, #7c3aed 70%, transparent 100%)',
                    display: 'flex',
                }} />
            </div>
        ),
        { ...size }
    )
}
