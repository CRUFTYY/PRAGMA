'use client'

import dynamic from 'next/dynamic'

// sileo importa Motion completo (con layout/projection). Diferido, no viaja en
// el JS inicial de las páginas que no muestran toasts; los toast() que se
// disparen antes quedan en su store y aparecen al montar.
const SileoToaster = dynamic(() => import('sileo').then((mod) => mod.Toaster), { ssr: false })

export default function Toaster() {
    return <SileoToaster theme="dark" options={{ fill: '#0A0A0B' }} />
}
