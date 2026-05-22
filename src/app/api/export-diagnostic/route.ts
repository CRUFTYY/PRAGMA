import { NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase-server'
import prisma from '@/lib/prisma'
import ExcelJS from 'exceljs'
import { format } from 'date-fns'
import Decimal from 'decimal.js'
import { checkRateLimit } from '@/lib/rate-limit'

export async function GET(request: Request) {
    try {
        const supabase = await createClient()
        const { data: { user } } = await supabase.auth.getUser()

        if (!user) {
            return new NextResponse('Unauthorized', { status: 401 })
        }

        // PRO subscription check
        const { checkIsPro } = await import('@/lib/pricing')
        const isPro = await checkIsPro(user.id)
        if (!isPro) {
            return new NextResponse('Los exports están disponibles únicamente en el plan PRO', { status: 403 })
        }

        // SEC-007: Rate limit Excel exports (5 per minute — CPU/memory intensive)
        if (!checkRateLimit('export_diagnostic', user.id, 5, 60)) {
            return new NextResponse('Too Many Requests', { status: 429 })
        }

        const expenses = await (prisma as any).expenses.findMany({
            where: { user_id: user.id },
            orderBy: { executed_at: 'desc' },
            take: 3000 // Defensive limit against memory overflow during Excel buffer allocation
        })

        const workbook = new ExcelJS.Workbook()
        workbook.creator = 'PRAGMA.investments'
        workbook.created = new Date()

        // HOJA 1: RESUMEN EJECUTIVO
        const summarySheet = workbook.addWorksheet('Resumen Ejecutivo')
        summarySheet.columns = [
            { header: 'Nivel de Importancia', key: 'level', width: 25 },
            { header: 'Total (ARS)', key: 'total', width: 20 },
            { header: 'Porcentaje', key: 'percentage', width: 15 },
        ]

        // Agregar estilos cabecera
        summarySheet.getRow(1).font = { bold: true, color: { argb: 'FFFFFFFF' } }
        summarySheet.getRow(1).fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF000000' } }

        const totals: Record<string, number> = {
            VITAL: 0,
            ESTRATEGICO: 0,
            FLEXIBLE: 0,
            ELIMINABLE: 0
        }

        let granTotal = 0
        expenses.forEach((ex: any) => {
            const amount = ex.amount ? Number(ex.amount.toString()) : 0
            totals[ex.importance_level] += amount
            granTotal += amount
        })

        const rows = Object.entries(totals).map(([level, val]) => ({
            level,
            total: val,
            percentage: granTotal > 0 ? val / granTotal : 0
        }))

        summarySheet.addRows(rows)

        // Formato numérico
        summarySheet.getColumn('total').numFmt = '"$"#,##0.00'
        summarySheet.getColumn('percentage').numFmt = '0.00%'

        // HOJA 2: REGISTRO TRANSACCIONAL
        const dataSheet = workbook.addWorksheet('Transacciones')
        dataSheet.columns = [
            { header: 'Fecha', key: 'date', width: 15 },
            { header: 'Descripción', key: 'desc', width: 40 },
            { header: 'Categoría', key: 'category', width: 20 },
            { header: 'Importancia', key: 'importance', width: 20 },
            { header: 'Moneda', key: 'currency', width: 10 },
            { header: 'Monto', key: 'amount', width: 20 }
        ]

        dataSheet.getRow(1).font = { bold: true }
        dataSheet.getRow(1).fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFE0E0E0' } }

        expenses.forEach((ex: any) => {
            dataSheet.addRow({
                date: format(new Date(ex.executed_at), 'dd/MM/yyyy'),
                desc: ex.description,
                category: ex.category,
                importance: ex.importance_level,
                currency: ex.currency,
                amount: Number(ex.amount.toString())
            })
        })

        dataSheet.getColumn('amount').numFmt = '"$"#,##0.00'

        // Formato condicional: Rojo si es Eliminable
        ;(dataSheet as any).addConditionalFormatting({
            ref: `A2:F${expenses.length + 1}`,
            rules: [
                {
                    type: 'expression',
                    formulae: ['=$D2="ELIMINABLE"'],
                    style: { fill: { type: 'pattern', pattern: 'solid', bgColor: { argb: 'FFFFCCCC' } }, font: { color: { argb: 'FF990000' }, bold: true } }
                }
            ]
        })

        const buffer = await workbook.xlsx.writeBuffer()

        return new NextResponse(buffer, {
            headers: {
                'Content-Disposition': 'attachment; filename="diagnostico_financiero.xlsx"',
                'Content-Type': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
            }
        })
    } catch (error) {
        console.error('Error exporting Excel:', error)
        return new NextResponse('Internal Error', { status: 500 })
    }
}
