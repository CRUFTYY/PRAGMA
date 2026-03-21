'use client'

import Script from 'next/script'
import { Analytics } from "@vercel/analytics/react"
import { useConsent } from './consent-context'

export function ConsentScripts() {
    const { consent, isLoaded } = useConsent()

    if (!isLoaded) return null

    return (
        <>
            {/* Vercel Analytics - Loaded if Analytics consent is given */}
            {consent.analytics && process.env.NODE_ENV === 'production' && <Analytics />}

            {/* Mercado Pago SDK - Loaded if Marketing/Technical consent is given (usually technical for payment but used for tracking too) */}
            {/* Based on user request, we block non-essentials. MP SDK is often used for tracking too. */}
            {(consent.marketing || consent.technical) && (
                <Script
                    src="https://sdk.mercadopago.com/js/v2"
                    strategy="lazyOnload"
                />
            )}

            {/* Placeholder for Google Analytics if the user provides the ID */}
            {consent.analytics && process.env.NEXT_PUBLIC_GA_ID && (
                <>
                    <Script
                        src={`https://www.googletagmanager.com/gtag/js?id=${process.env.NEXT_PUBLIC_GA_ID}`}
                        strategy="afterInteractive"
                    />
                    <Script id="google-analytics" strategy="afterInteractive">
                        {`
                            window.dataLayer = window.dataLayer || [];
                            function gtag(){dataLayer.push(arguments);}
                            gtag('js', new Date());
                            gtag('config', '${process.env.NEXT_PUBLIC_GA_ID}');
                        `}
                    </Script>
                </>
            )}
        </>
    )
}
