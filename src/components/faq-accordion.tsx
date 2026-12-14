'use client'

import { useState } from 'react'
import { Plus, Minus } from 'lucide-react'

export type FAQItem = {
    question: string
    answer: string
    category?: string
}

export function FaqAccordion({ faqs }: { faqs: FAQItem[] }) {
    const [openIndex, setOpenIndex] = useState<number | null>(0)

    return (
        <div className="pv2-dash-panel divide-y divide-[var(--pv2-line)] overflow-hidden">
            {faqs.map((faq, index) => {
                const isOpen = openIndex === index
                return (
                    <div key={faq.question}>
                        <button
                            type="button"
                            onClick={() => setOpenIndex(isOpen ? null : index)}
                            aria-expanded={isOpen}
                            className="w-full flex items-center justify-between gap-4 px-5 sm:px-6 py-5 text-left hover:bg-white/[0.02] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--pv2-accent)]"
                        >
                            <span className="text-sm sm:text-base font-medium text-[var(--pv2-ink-strong)] leading-snug">
                                {faq.question}
                            </span>
                            <span className="w-7 h-7 rounded-lg border border-[var(--pv2-line)] bg-white/[0.03] flex items-center justify-center text-[var(--pv2-muted)] shrink-0">
                                {isOpen ? <Minus className="w-3.5 h-3.5" aria-hidden="true" /> : <Plus className="w-3.5 h-3.5" aria-hidden="true" />}
                            </span>
                        </button>
                        {isOpen && (
                            <div className="px-5 sm:px-6 pb-5">
                                <div
                                    className="text-sm text-[var(--pv2-muted)] leading-relaxed [&_a]:text-[var(--pv2-accent)] [&_a:hover]:underline [&_a]:underline-offset-4"
                                    dangerouslySetInnerHTML={{ __html: faq.answer }}
                                />
                            </div>
                        )}
                    </div>
                )
            })}
        </div>
    )
}
