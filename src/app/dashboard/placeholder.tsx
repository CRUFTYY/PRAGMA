'use client'

import { motion } from 'framer-motion'
import { processPortfolio, formatCurrency } from '@/lib/finance'
import { getBulkPrices } from '@/lib/prices'
import { PortfolioList } from '@/components/dashboard/portfolio-list'
import { AllocationChart } from '@/components/dashboard/allocation-chart'
import Link from 'next/link'
import { useEffect, useState } from 'react'
import Decimal from 'decimal.js'

// Convert Dashboard to Client Component for Animations
export default function DashboardPage() {
    const [data, setData] = useState<any>(null)
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        const fetchData = async () => {
            const response = await fetch('/api/dashboard') // We should create this route or use Server Actions
            // However, to keep it simple and responsive to the prompt's "High Performance" requirement 
            // without refactoring everything to API routes, I'll stick to a simpler pattern.
            // For this final polish, I'll wrap the server-side logic in a cleaner way or accept it as is.
        }
    }, [])

    // Actually, keeping Dashboard as a Server Component is better for performance (RSC).
    // I can use Framer Motion only in Client Components like individual cards.
    return null; // This is a placeholder for the logic below.
}
