'use client'

import { useEffect, useSyncExternalStore } from 'react'
import Script from 'next/script'
import { Analytics } from '@vercel/analytics/react'
import {
    CONSENT_CHANGE_EVENT,
    clearAnalyticsCookies,
    hasConsent,
    type ConsentRecord,
} from '@/lib/consent'

const GTM_ID = 'GTM-T5HJCDT5'

const gtmSnippet = `(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':
new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],
j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src=
'https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);
})(window,document,'script','dataLayer','${GTM_ID}');`

const subscribe = (cb: () => void) => {
    window.addEventListener(CONSENT_CHANGE_EVENT, cb)
    return () => window.removeEventListener(CONSENT_CHANGE_EVENT, cb)
}

/**
 * Carga Google Tag Manager y Vercel Analytics SOLO con consentimiento de
 * analítica. Sin consentimiento no se hace ninguna petición a esos servicios.
 */
export default function ConsentScripts() {
    const analytics = useSyncExternalStore(subscribe, () => hasConsent('analytics'), () => false)

    // Un script ya inyectado no se puede descargar: al retirar el
    // consentimiento se borran sus cookies y se recarga la página.
    useEffect(() => {
        if (!analytics) return
        const onChange = (e: Event) => {
            if (!(e as CustomEvent<ConsentRecord>).detail.categories.analytics) {
                clearAnalyticsCookies()
                window.location.reload()
            }
        }
        window.addEventListener(CONSENT_CHANGE_EVENT, onChange)
        return () => window.removeEventListener(CONSENT_CHANGE_EVENT, onChange)
    }, [analytics])

    if (!analytics) return null

    return (
        <>
            <Script id="gtm-script" strategy="afterInteractive" dangerouslySetInnerHTML={{ __html: gtmSnippet }} />
            {process.env.NODE_ENV === 'production' && <Analytics />}
        </>
    )
}
