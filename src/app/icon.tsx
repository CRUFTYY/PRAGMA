import { ImageResponse } from 'next/og'

export const size = {
    width: 32,
    height: 32,
}
export const contentType = 'image/png'

export default function Icon() {
    return new ImageResponse(
        (
            <div
                style={{
                    width: '100%',
                    height: '100%',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    background: '#000',
                    borderRadius: '7.68px', // 24/100 * 32
                    overflow: 'hidden',
                    position: 'relative',
                }}
            >
                <svg viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg" style={{ width: '100%', height: '100%', position: 'absolute' }}>
                    <path d="M35 70L55 30H65L45 70H35Z" fill="#22c55e" />
                    <rect x="32" y="30" width="12" height="12" fill="white" />
                </svg>
            </div>
        ),
        {
            ...size,
        }
    )
}
