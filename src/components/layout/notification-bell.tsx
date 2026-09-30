'use client'

import { useState, useEffect } from 'react'
import { Bell } from 'lucide-react'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'


interface Notification {
    id: string
    title: string
    message: string
    is_read: boolean
    created_at: string
}

export function NotificationBell() {
    const [notifications, setNotifications] = useState<Notification[]>([])
    const [unreadCount, setUnreadCount] = useState(0)

    const fetchNotifications = async () => {
        try {
            const res = await fetch('/api/notifications')
            if (res.ok) {
                const data = await res.json()
                setNotifications(data)
                setUnreadCount(data.filter((n: Notification) => !n.is_read).length)
            }
        } catch (e) {
            console.error(e)
        }
    }

    useEffect(() => {
        fetchNotifications()
        // Poll every minute
        const interval = setInterval(fetchNotifications, 60000)
        return () => clearInterval(interval)
    }, [])

    const handleOpenChange = async (open: boolean) => {
        if (open && unreadCount > 0) {
            // Optimistic mark as read
            const unreadIds = notifications.filter(n => !n.is_read).map(n => n.id)
            setUnreadCount(0)

            try {
                await fetch('/api/notifications', {
                    method: 'PATCH',
                    body: JSON.stringify({ ids: unreadIds })
                })
                // Refetch to confirm
                fetchNotifications()
            } catch (e) {
                console.error(e)
            }
        }
    }

    return (
        <Popover onOpenChange={handleOpenChange}>
            <PopoverTrigger asChild>
                <button className="relative p-[var(--space-2)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors duration-[var(--transition-base)]" aria-label="Notificaciones">
                    <Bell className="w-5 h-5" />
                    {unreadCount > 0 && (
                        <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-purple-500 rounded-full animate-pulse" />
                    )}
                </button>
            </PopoverTrigger>
            <PopoverContent className="w-80 p-0 bg-zinc-950 border-white/10 shadow-2xl backdrop-blur-xl" align="end">
                <div className="p-4 border-b border-white/5 bg-white/5 font-bold text-[10px] text-white flex justify-between items-center uppercase tracking-widest">
                    <span>Notificaciones</span>
                    {unreadCount > 0 && (
                        <span className="text-[9px] bg-emerald-400 px-2 py-0.5 rounded-full text-black font-black animate-pulse">
                            {unreadCount} NUEVAS
                        </span>
                    )}
                </div>
                <div className="max-h-[350px] overflow-y-auto p-2 custom-scrollbar">
                    {notifications.length === 0 ? (
                        <div className="py-12 text-center text-zinc-400 text-xs italic">
                            No tienes notificaciones pendientes.
                        </div>
                    ) : (
                        notifications.map(n => (
                            <div 
                                key={n.id} 
                                className={`p-4 rounded-2xl mb-1 transition-all border ${!n.is_read ? 'bg-white/5 border-white/10' : 'hover:bg-white/5 border-transparent opacity-60 hover:opacity-100'}`}
                            >
                                <h4 className="font-bold text-xs text-zinc-200">{n.title}</h4>
                                <p className="text-[11px] text-zinc-400 mt-1 leading-relaxed">{n.message}</p>
                                <div className="mt-2 text-[10px] text-zinc-400 font-medium uppercase tracking-wide">
                                    {new Date(n.created_at).toLocaleDateString()}
                                </div>
                            </div>
                        ))
                    )}
                </div>
            </PopoverContent>
        </Popover>
    )
}
