'use client'

import { useState } from 'react'
import { Plus, Minus } from 'lucide-react'

export type FAQItem = {
    question: string
    answer: string
}

export function FaqAccordion({ faqs }: { faqs: FAQItem[] }) {
    return (
        <div className="space-y-4">
            {faqs.map((faq, index) => (
                <FAQItemCard key={index} question={faq.question} answer={faq.answer} />
            ))}
        </div>
    )
}

function FAQItemCard({ question, answer }: { question: string; answer: string }) {
    const [isOpen, setIsOpen] = useState(false)

    return (
        <div className="border border-zinc-800 rounded-xl bg-zinc-950/95 overflow-hidden transition duration-300">
            <button
                onClick={() => setIsOpen(!isOpen)}
                className="w-full flex items-center justify-between p-6 text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500/50"
                aria-expanded={isOpen}
            >
                <span className="text-lg font-medium text-zinc-100">{question}</span>
                <span className="ml-6 flex-shrink-0 text-zinc-400">
                    {isOpen ? <Minus className="w-5 h-5" /> : <Plus className="w-5 h-5" />}
                </span>
            </button>
            <div
                className={`transition duration-300 ease-in-out ${isOpen ? 'max-h-96 opacity-100' : 'max-h-0 opacity-0'}`}
            >
                <div
                    className="px-6 pb-6 text-zinc-400 text-base leading-relaxed [&_a]:text-purple-400 [&_a:hover]:text-purple-300 [&_a]:underline [&_a]:underline-offset-2"
                    dangerouslySetInnerHTML={{ __html: answer }}
                />
            </div>
        </div>
    )
}
