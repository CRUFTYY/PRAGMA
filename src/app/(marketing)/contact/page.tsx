'use client'

import { useActionState, useEffect } from 'react'
import { Mail, MapPin, Send, Loader2 } from 'lucide-react'
import { LegalHeader } from '@/components/legal-header'
import { toast } from 'sonner'
import { submitContactForm, ContactFormState } from './actions'

const initialState: ContactFormState = {
    message: '',
    success: undefined,
}

function SubmitButton() {
    // Note: useFormStatus is available in react-dom, but since we are handling 
    // loading state manually or via useActionState's pending flag, we can use that.
    return (
        <button
            type="submit"
            className="w-full bg-zinc-100 hover:bg-white text-black font-medium py-3 rounded-lg flex items-center justify-center gap-2 transition-colors mt-6 disabled:opacity-50 disabled:cursor-not-allowed group"
        >
            <span className="group-disabled:hidden flex items-center gap-2">
                Enviar mensaje
                <Send className="w-4 h-4" />
            </span>
            <span className="hidden group-disabled:flex items-center gap-2">
                Enviando...
                <Loader2 className="w-4 h-4 animate-spin" />
            </span>
        </button>
    )
}

export default function ContactPage() {
    const [state, formAction, pending] = useActionState(submitContactForm, initialState)

    useEffect(() => {
        if (state.success === true) {
            toast.success(state.message || 'Mensaje enviado correctamente')
            // Opcionalmente limpiar el formulario aquí si tuviésemos un ref
        } else if (state.success === false) {
            toast.error(state.message || 'Hubo un error al enviar el formulario')
        }
    }, [state])
    return (
        <div className="min-h-screen bg-black text-white pt-32 pb-16 px-6 relative selection:bg-blue-500/30">
            <LegalHeader />
            {/* Background elements */}
            <div className="absolute top-20 left-10 w-[400px] h-[400px] bg-blue-900/10 blur-[120px] rounded-full pointer-events-none" />

            <div className="max-w-5xl mx-auto relative z-10">
                <div className="text-center mb-16">
                    <h1 className="text-4xl md:text-5xl font-bold mb-4 tracking-tight">Contacto</h1>
                    <p className="text-zinc-400 text-lg">Estamos aquí para ayudarte. Ponte en contacto con el equipo de PRAGMA.</p>
                </div>

                <div className="grid md:grid-cols-2 gap-12">
                    {/* Contact Info */}
                    <div className="space-y-8">
                        <div>
                            <h2 className="text-2xl font-semibold mb-6">Información de Contacto</h2>
                            <p className="text-zinc-400 leading-relaxed mb-8">
                                Si tenés alguna duda sobre la plataforma, sobre la gobernanza de capital o si simplemente deseás reportar un problema técnico, envianos un mensaje. Responderemos en la brevedad de lo posible.
                            </p>
                        </div>

                        <div className="space-y-6">
                            <div className="flex items-center gap-4 text-zinc-300">
                                <div className="w-12 h-12 rounded-full bg-zinc-900 flex items-center justify-center border border-zinc-800">
                                    <Mail className="w-5 h-5 text-blue-400" />
                                </div>
                                <div>
                                    <p className="text-sm text-zinc-500">Email Soporte</p>
                                    <p className="font-medium">support@pragma-capital.com</p>
                                </div>
                            </div>

                            <div className="flex items-center gap-4 text-zinc-300">
                                <div className="w-12 h-12 rounded-full bg-zinc-900 flex items-center justify-center border border-zinc-800">
                                    <MapPin className="w-5 h-5 text-emerald-400" />
                                </div>
                                <div>
                                    <p className="text-sm text-zinc-500">Ubicación</p>
                                    <p className="font-medium">Global (Remote)</p>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Contact Form Form (Visual Only for now) */}
                    <div className="bg-zinc-950 border border-zinc-800 rounded-2xl p-8 relative overflow-hidden">
                        <div className="absolute top-0 right-0 w-32 h-32 bg-blue-500/5 blur-[50px] rounded-full pointer-events-none" />

                        <h3 className="text-xl font-medium mb-6">Envíanos un mensaje</h3>
                        <form action={formAction} className="space-y-4">
                            <fieldset disabled={pending} className="space-y-4">
                                <div className="grid grid-cols-2 gap-4">
                                    <div className="space-y-2">
                                        <label className="text-sm text-zinc-400">Nombre</label>
                                        <input
                                            type="text"
                                            name="name"
                                            required
                                            className="w-full bg-zinc-900 border border-zinc-800 rounded-lg px-4 py-2.5 text-zinc-100 focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500 transition-all"
                                            placeholder="Tu nombre"
                                        />
                                        {state.errors?.name && <p className="text-red-400 text-xs mt-1">{state.errors.name[0]}</p>}
                                    </div>
                                    <div className="space-y-2">
                                        <label className="text-sm text-zinc-400">Email</label>
                                        <input
                                            type="email"
                                            name="email"
                                            required
                                            className="w-full bg-zinc-900 border border-zinc-800 rounded-lg px-4 py-2.5 text-zinc-100 focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500 transition-all"
                                            placeholder="tu@email.com"
                                        />
                                        {state.errors?.email && <p className="text-red-400 text-xs mt-1">{state.errors.email[0]}</p>}
                                    </div>
                                </div>

                                <div className="space-y-2">
                                    <label className="text-sm text-zinc-400">Asunto</label>
                                    <input
                                        type="text"
                                        name="subject"
                                        required
                                        className="w-full bg-zinc-900 border border-zinc-800 rounded-lg px-4 py-2.5 text-zinc-100 focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500 transition-all"
                                        placeholder="Soporte Técnico"
                                    />
                                    {state.errors?.subject && <p className="text-red-400 text-xs mt-1">{state.errors.subject[0]}</p>}
                                </div>

                                <div className="space-y-2">
                                    <label className="text-sm text-zinc-400">Mensaje</label>
                                    <textarea
                                        name="message"
                                        required
                                        rows={4}
                                        className="w-full bg-zinc-900 border border-zinc-800 rounded-lg px-4 py-2.5 text-zinc-100 focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500 transition-all resize-none"
                                        placeholder="¿En qué te podemos ayudar?"
                                    ></textarea>
                                    {state.errors?.message && <p className="text-red-400 text-xs mt-1">{state.errors.message[0]}</p>}
                                </div>

                                <SubmitButton />
                            </fieldset>
                        </form>
                    </div>
                </div>
            </div>
        </div>
    )
}
