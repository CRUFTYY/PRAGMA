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
            <PopoverContent className="w-80 p-0 bg-[var(--widget-bg)] border-[var(--widget-border)] shadow-[var(--shadow-xl)]" align="end">
                <div className="p-[var(--space-3)] border-b border-[var(--widget-border)] font-bold text-sm text-[var(--text-primary)] flex justify-between items-center">
                    <span>Notificaciones</span>
                    {unreadCount > 0 && <span className="text-[10px] bg-purple-500 px-1.5 rounded text-white">{unreadCount} nuevas</span>}
                </div>
                <div className="max-h-[300px] overflow-y-auto p-[var(--space-1)]">
                    {notifications.length === 0 ? (
                        <div className="py-[var(--space-8)] text-center text-[var(--text-tertiary)] text-xs">
                            Nada por acá.
                        </div>
                    ) : (
                        notifications.map(n => (
                            <div key={n.id} className={`p-[var(--space-3)] rounded-md mb-[var(--space-1)] ${!n.is_read ? 'bg-[var(--btn-bg-hover)]' : 'hover:bg-[var(--btn-bg-hover)]/50'}`}>
                                <h4 className="font-bold text-xs text-[var(--text-secondary)]">{n.title}</h4>
                                <p className="text-xs text-[var(--text-tertiary)] mt-[var(--space-1)]">{n.message}</p>
                            </div>
                        ))
                    )}
                </div>
            </PopoverContent>
        </Popover>
    )
}
