import { createClient } from '@/lib/supabase'

export async function fetchExportData() {
    const supabase = createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) throw new Error("No user")
    
    const { data, error } = await supabase
        .from('transactions')
        .select(`
            *,
            portfolios!inner(name)
        `)
        .eq('user_id', user.id)
        
    if (error) throw error
    
    // Flatten portfolio name
    return data.map((row: any) => {
        const { portfolios, ...rest } = row
        return {
            ...rest,
            portfolio_name: portfolios.name
        }
    })
}

export function downloadJSON(data: any[], filename: string) {
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = filename
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)
}

export function generateCSVString(data: any[]): string {
    if (!data || data.length === 0) return ''
    const headers = Object.keys(data[0])
    const rows = data.map(row => headers.map(header => {
        const val = row[header]
        if (typeof val === 'string') return `"${val.replace(/"/g, '""')}"`
        return val
    }).join(','))
    return [headers.join(','), ...rows].join('\n')
}

export function downloadCSV(data: any[], filename: string) {
    if (!data || data.length === 0) throw new Error("Sin datos")
    const headers = Object.keys(data[0])
    const rows = data.map(row => headers.map(header => {
        const val = row[header]
        if (typeof val === 'string') {
            return `"${val.replace(/"/g, '""')}"`
        }
        return val
    }).join(','))
    
    const csvContent = [headers.join(','), ...rows].join('\n')
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = filename
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)
}
