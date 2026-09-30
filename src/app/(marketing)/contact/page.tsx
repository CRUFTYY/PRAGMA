'use client'

import { useActionState, useEffect } from 'react'
import { Mail, MapPin, Send, Loader2 } from 'lucide-react'
import Link from 'next/link'
import { sileo as toast } from 'sileo'
import { motion, AnimatePresence } from 'framer-motion'
import { submitContactForm, ContactFormState } from './actions'

const initialState: ContactFormState = {
    message: '',
    success: undefined,
}

function SubmitButton() {
    return (
        <button
            type="submit"
            className="w-full bg-zinc-100 hover:bg-white text-black font-medium py-3 rounded-lg transition-all mt-6 disabled:opacity-80 disabled:cursor-not-allowed group relative overflow-hidden"
        >
            <span className="flex items-center justify-center gap-2 transition-transform duration-300 group-disabled:-translate-y-12">
                Enviar mensaje
                <Send className="w-4 h-4 group-hover:translate-x-1 group-hover:-translate-y-1 transition-transform duration-300" />
            </span>
            <div className="absolute inset-0 flex items-center justify-center gap-2 bg-zinc-300 transition-transform duration-300 translate-y-12 group-disabled:translate-y-0">
                <span className="text-zinc-700 font-medium tracking-tight">Procesando...</span>
                <Loader2 className="w-4 h-4 animate-spin text-zinc-700" />
            </div>
        </button>
    )
}

export default function ContactPage() {
    const [state, formAction, pending] = useActionState(submitContactForm, initialState)

    useEffect(() => {
        if (state.success === true) {
            toast.success({ title: state.message || 'Mensaje enviado correctamente' })
            // Opcionalmente limpiar el formulario acá si tuviésemos un ref
        } else if (state.success === false) {
            toast.error({ title: state.message || 'Hubo un error al enviar el formulario' })
        }
    }, [state])
    return (
        <div className="min-h-screen text-white pt-24 pb-16 px-6 relative">
            {/* Background elements */}
            <div className="absolute top-20 left-10 w-[400px] h-[400px] bg-blue-900/10 blur-[120px] rounded-full pointer-events-none" />

            <div className="max-w-5xl mx-auto relative z-10">
                <div className="text-center mb-16">
                    <h1 className="text-4xl md:text-5xl font-bold mb-4 tracking-tight">Contacto</h1>
                    <p className="text-zinc-400 text-lg">Estamos acá para ayudarte. Ponte en contacto con el equipo de PRAGMA.investments.</p>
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
                                <div className="w-12 h-12 rounded-full bg-[var(--widget-bg)] flex items-center justify-center border border-[var(--widget-border)]">
                                    <Mail className="w-5 h-5 text-blue-400" />
                                </div>
                                <div>
                                    <p className="font-medium">help.pragma@gmail.com</p>
                                </div>
                            </div>

                            <div className="flex items-center gap-4 text-zinc-300">
                                <div className="w-12 h-12 rounded-full bg-[var(--widget-bg)] flex items-center justify-center border border-[var(--widget-border)]">
                                    <MapPin className="w-5 h-5 text-emerald-400" />
                                </div>
                                <div>
                                    <p className="text-sm text-zinc-400">Ubicación</p>
                                    <p className="font-medium">Global (Remote)</p>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Contact Form Area with SVG Animations */}
                    <div className="bg-[var(--widget-bg)] border border-[var(--widget-border)] rounded-2xl p-8 relative overflow-hidden min-h-[480px]">
                        <div className="absolute top-0 right-0 w-32 h-32 bg-blue-500/5 blur-[50px] rounded-full pointer-events-none" />

                        <AnimatePresence mode="wait">
                            {state.success ? (
                                <motion.div
                                    key="success"
                                    initial={{ opacity: 0, scale: 0.95 }}
                                    animate={{ opacity: 1, scale: 1 }}
                                    className="flex flex-col items-center justify-center h-full absolute inset-0 text-center px-6"
                                >
                                    {/* Flying Paper Plane SVG Animation */}
                                    <motion.div
                                        initial={{ x: -80, y: 80, opacity: 0, scale: 0.5 }}
                                        animate={{
                                            x: [0, 40, 200],
                                            y: [0, -40, -150],
                                            opacity: [0, 1, 0],
                                            scale: [0.5, 1, 0.8]
                                        }}
                                        transition={{ duration: 2, ease: "easeInOut", times: [0, 0.4, 1] }}
                                        className="absolute pointer-events-none"
                                    >
                                        <svg width="64" height="64" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                                            <path d="M22 2L11 13" stroke="#3b82f6" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                                            <path d="M22 2L15 22L11 13L2 9L22 2Z" stroke="#3b82f6" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" fill="rgba(59,130,246,0.2)" />
                                        </svg>
                                    </motion.div>

                                    <motion.div
                                        initial={{ opacity: 0, scale: 0.8 }}
                                        animate={{ opacity: 1, scale: 1 }}
                                        transition={{ delay: 1.2, duration: 0.4 }}
                                        className="relative z-10 flex flex-col items-center mt-6"
                                    >
                                        {/* Drawing Checkmark SVG Animation */}
                                        <div className="w-16 h-16 rounded-2xl bg-blue-500/10 border border-blue-500/20 flex items-center justify-center mb-6 shadow-[0_0_30px_rgba(59,130,246,0.2)]">
                                            <motion.svg
                                                width="32" height="32" viewBox="0 0 24 24" fill="none"
                                            >
                                                <motion.path
                                                    d="M20 6L9 17L4 12"
                                                    stroke="#3b82f6"
                                                    strokeWidth="3"
                                                    strokeLinecap="round"
                                                    strokeLinejoin="round"
                                                    initial={{ pathLength: 0 }}
                                                    animate={{ pathLength: 1 }}
                                                    transition={{ delay: 1.5, duration: 0.6, ease: "easeOut" }}
                                                />
                                            </motion.svg>
                                        </div>
                                        <h3 className="text-2xl font-bold mb-3 text-white tracking-tight">¡Mensaje enviado!</h3>
                                        <p className="text-zinc-400 max-w-xs leading-relaxed">
                                            Recibimos tus comentarios y el equipo se pondrá en contacto pronto.
                                        </p>
                                        <button
                                            onClick={() => window.location.reload()}
                                            className="mt-8 text-sm font-medium text-blue-400 hover:text-blue-300 transition-colors"
                                        >
                                            Enviar otro mensaje
                                        </button>
                                    </motion.div>
                                </motion.div>
                            ) : (
                                <motion.div
                                    key="form"
                                    initial={{ opacity: 0 }}
                                    animate={{ opacity: 1 }}
                                    exit={{ opacity: 0, scale: 0.95, filter: "blur(4px)" }}
                                    transition={{ duration: 0.4 }}
                                >
                                    <h3 className="text-xl font-medium mb-6">Envíanos un mensaje</h3>
                                    <form action={formAction} className="space-y-4">
                                        <fieldset disabled={pending} className="space-y-4">
                                            {/* Campo trampa anti-spam: oculto para personas y lectores de pantalla */}
                                            <div aria-hidden="true" className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
                                                <label htmlFor="contact-website">No completar este campo</label>
                                                <input id="contact-website" type="text" name="website" tabIndex={-1} autoComplete="off" />
                                            </div>
                                            <div className="grid grid-cols-2 gap-4">
                                                <div className="space-y-2">
                                                    <label htmlFor="contact-name" className="text-sm text-zinc-400">Nombre</label>
                                                    <input
                                                        type="text"
                                                        name="name"
                                                        id="contact-name"
                                                        required
                                                        maxLength={60}
                                                        className="w-full h-[var(--input-height)] bg-[var(--input-bg-default)] border border-[var(--input-border-default)] rounded-md px-3 py-2 text-sm text-white placeholder:text-zinc-400 transition-[border-color,box-shadow,background-color] duration-[var(--transition-base)] hover:bg-[var(--input-bg-hover)] hover:border-[var(--input-border-hover)] focus-visible:outline-none focus-visible:border-[var(--input-border-focus)] focus-visible:shadow-[var(--input-focus-ring)]"
                                                        placeholder="Tu nombre"
                                                    />
                                                    {state.errors?.name && <p role="alert" className="text-red-400 text-xs mt-1">{state.errors.name[0]}</p>}
                                                </div>
                                                <div className="space-y-2">
                                                    <label htmlFor="contact-email" className="text-sm text-zinc-400">Email</label>
                                                    <input
                                                        type="email"
                                                        name="email"
                                                        id="contact-email"
                                                        required
                                                        maxLength={100}
                                                        className="w-full h-[var(--input-height)] bg-[var(--input-bg-default)] border border-[var(--input-border-default)] rounded-md px-3 py-2 text-sm text-white placeholder:text-zinc-400 transition-[border-color,box-shadow,background-color] duration-[var(--transition-base)] hover:bg-[var(--input-bg-hover)] hover:border-[var(--input-border-hover)] focus-visible:outline-none focus-visible:border-[var(--input-border-focus)] focus-visible:shadow-[var(--input-focus-ring)]"
                                                        placeholder="tu@email.com"
                                                    />
                                                    {state.errors?.email && <p role="alert" className="text-red-400 text-xs mt-1">{state.errors.email[0]}</p>}
                                                </div>
                                            </div>

                                            <div className="space-y-2">
                                                <label htmlFor="contact-subject" className="text-sm text-zinc-400">Asunto</label>
                                                <input
                                                    type="text"
                                                    name="subject"
                                                        id="contact-subject"
                                                    required
                                                    maxLength={120}
                                                    className="w-full h-[var(--input-height)] bg-[var(--input-bg-default)] border border-[var(--input-border-default)] rounded-md px-3 py-2 text-sm text-white placeholder:text-zinc-400 transition-[border-color,box-shadow,background-color] duration-[var(--transition-base)] hover:bg-[var(--input-bg-hover)] hover:border-[var(--input-border-hover)] focus-visible:outline-none focus-visible:border-[var(--input-border-focus)] focus-visible:shadow-[var(--input-focus-ring)]"
                                                    placeholder="Soporte Técnico"
                                                />
                                                {state.errors?.subject && <p role="alert" className="text-red-400 text-xs mt-1">{state.errors.subject[0]}</p>}
                                            </div>

                                            <div className="space-y-2">
                                                <label htmlFor="contact-message" className="text-sm text-zinc-400">Mensaje</label>
                                                <textarea
                                                    name="message"
                                                        id="contact-message"
                                                    required
                                                    rows={4}
                                                    maxLength={2000}
                                                    className="w-full min-h-[120px] bg-[var(--input-bg-default)] border border-[var(--input-border-default)] rounded-md px-3 py-2 text-sm text-white placeholder:text-zinc-400 transition-[border-color,box-shadow,background-color] duration-[var(--transition-base)] hover:bg-[var(--input-bg-hover)] hover:border-[var(--input-border-hover)] focus-visible:outline-none focus-visible:border-[var(--input-border-focus)] focus-visible:shadow-[var(--input-focus-ring)] resize-none"
                                                    placeholder="¿En qué te podemos ayudar?"
                                                ></textarea>
                                                {state.errors?.message && <p role="alert" className="text-red-400 text-xs mt-1">{state.errors.message[0]}</p>}
                                            </div>

                                            <div className="flex items-start gap-3 py-2">
                                                <input
                                                    type="checkbox"
                                                    id="rgpd-consent"
                                                    name="consent"
                                                    value="yes"
                                                    required
                                                    className="mt-1 w-4 h-4 bg-[var(--input-bg-default)] border border-[var(--input-border-default)] rounded accent-emerald-500 focus:ring-emerald-500/50 transition-all cursor-pointer"
                                                />
                                                <label htmlFor="rgpd-consent" className="text-xs text-zinc-400 cursor-pointer leading-relaxed">
                                                    He leído y acepto la <Link href="/privacy" className="text-blue-400 hover:text-blue-300 underline underline-offset-4 decoration-blue-500/30">Política de Privacidad</Link> y consiento que se traten mi nombre, email y mensaje para responder esta consulta.
                                                </label>
                                                {state.errors?.consent && <p role="alert" className="text-red-400 text-xs">{state.errors.consent[0]}</p>}
                                            </div>

                                            <SubmitButton />
                                        </fieldset>
                                    </form>
                                </motion.div>
                            )}
                        </AnimatePresence>
                    </div>
                </div>
            </div>
        </div>
    )
}
