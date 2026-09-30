'use client'

import { useEffect, useRef, useState } from 'react'
import Script from 'next/script'
import { Analytics } from '@vercel/analytics/react'
import {
    CONSENT_CHANGE_EVENT,
    clearAnalyticsCookies,
    readConsent,
    type ConsentRecord,
} from '@/lib/cookie-consent'

const GTM_ID = 'GTM-T5HJCDT5'

/**
 * Carga Google Tag Manager y Vercel Analytics únicamente si el usuario dio
 * consentimiento de analítica. Sin consentimiento no se descarga ningún script
 * ni se realiza ninguna petición a dominios de terceros de analítica.
 */
export default function AnalyticsLoader() {
    const [allowed, setAllowed] = useState(false)
    const allowedRef = useRef(false)

    useEffect(() => {
        setAllowed(readConsent()?.analytics === true)

        const onChange = (e: Event) => {
            const record = (e as CustomEvent<ConsentRecord>).detail
            if (record.analytics) {
                setAllowed(true)
            } else if (allowedRef.current) {
                // GTM ya se ejecutó en esta página: la única forma de detenerlo es recargar.
                clearAnalyticsCookies()
                window.location.reload()
            } else {
                clearAnalyticsCookies()
            }
        }
        window.addEventListener(CONSENT_CHANGE_EVENT, onChange)
        return () => window.removeEventListener(CONSENT_CHANGE_EVENT, onChange)
    }, [])

    useEffect(() => {
        allowedRef.current = allowed
    }, [allowed])

    if (!allowed) return null

    return (
        <>
            <Script
                id="gtm-script"
                strategy="afterInteractive"
                dangerouslySetInnerHTML={{
                    __html: `(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':
new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],
j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src=
'https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);
})(window,document,'script','dataLayer','${GTM_ID}');`,
                }}
            />
            {process.env.NODE_ENV === 'production' && <Analytics />}
        </>
    )
}
