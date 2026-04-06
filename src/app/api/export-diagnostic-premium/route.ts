import { NextResponse } from 'next/server'
import { format } from 'date-fns'
import ExcelJS from 'exceljs'

export async function POST(request: Request) {
    try {
        const payload = await request.json()

        const workbook = new ExcelJS.Workbook()
        workbook.creator = 'PRAGMA.investments'
        workbook.created = new Date()

        // HOJA 1: RESUMEN DIRECTIVO CON GRÁFICOS INTEGRADOS (DATABARS)
        const wsResumen = workbook.addWorksheet('Resumen Analítico', { views: [{ showGridLines: false }] })
        
        wsResumen.columns = [
            { header: 'Métricas Globales', key: 'metric', width: 25 },
            { header: 'Valuación (Unificada)', key: 'value', width: 20 },
            { header: '', key: 'spacer', width: 5 },
            { header: 'Termografía de Categorías', key: 'cat_name', width: 25 },
            { header: 'Impacto Termográfico', key: 'cat_val', width: 25 },
        ]

        // Estilos de Cabecera
        wsResumen.getRow(1).font = { bold: true, color: { argb: 'FFFFFFFF' } }
        wsResumen.getRow(1).fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF18181B' } }
        wsResumen.getRow(1).alignment = { vertical: 'middle', horizontal: 'center' }

        // Datos Globales
        wsResumen.getCell('A2').value = 'Total Ingresos'
        wsResumen.getCell('B2').value = payload.resumen.totalIngresos || 0
        wsResumen.getCell('A3').value = 'Total Egresos'
        wsResumen.getCell('B3').value = payload.resumen.totalGastos || 0
        wsResumen.getCell('A4').value = 'Capital Libre'
        wsResumen.getCell('B4').value = payload.resumen.capitalLibre || 0
        wsResumen.getCell('A5').value = 'Fugas Eliminables'
        wsResumen.getCell('B5').value = payload.resumen.eliminable || 0

        // Estilizar Tabla
        for (let i = 2; i <= 5; i++) {
            wsResumen.getCell(`A${i}`).border = { top: {style:'thin'}, bottom: {style:'thin'}, left: {style:'thin'}, right: {style:'thin'} }
            wsResumen.getCell(`B${i}`).border = { top: {style:'thin'}, bottom: {style:'thin'}, left: {style:'thin'}, right: {style:'thin'} }
            wsResumen.getCell(`B${i}`).numFmt = '"$"#,##0.00'
        }

        // Datos de Categorías
        let catMaxRow = 1
        if (payload.categorias && payload.categorias.length > 0) {
            payload.categorias.forEach((cat: any, idx: number) => {
                const row = idx + 2
                wsResumen.getCell(`D${row}`).value = cat.name
                wsResumen.getCell(`E${row}`).value = cat.value
                wsResumen.getCell(`D${row}`).border = { top: {style:'thin'}, bottom: {style:'thin'}, left: {style:'thin'}, right: {style:'thin'} }
                wsResumen.getCell(`E${row}`).border = { top: {style:'thin'}, bottom: {style:'thin'}, left: {style:'thin'}, right: {style:'thin'} }
                wsResumen.getCell(`E${row}`).numFmt = '"$"#,##0.00'
                catMaxRow = row
            })

            // INYECTAR GRÁFICOS NATIVOS: Conditional Formatting DataBars
            ;(wsResumen as any).addConditionalFormatting({
                ref: `E2:E${catMaxRow}`,
                rules: [{
                    type: 'dataBar',
                    cfvo: [{ type: 'min' }, { type: 'max' }],
                    gradient: false,
                    color: { argb: 'FFEF4444' }, // Red para fugas termográficas
                    showValue: true,
                }]
            })
        }

        // HOJA 2: BÓVEDAS REGISTRALES
        const wsBovedas = workbook.addWorksheet('Topografía de Bóvedas', { views: [{ showGridLines: false }] })
        wsBovedas.columns = [
            { header: 'Bóveda', key: 'name', width: 30 },
            { header: 'Dinámica de Ingreso', key: 'in', width: 25 },
            { header: 'Fricción de Egreso', key: 'out', width: 25 },
        ]

        wsBovedas.getRow(1).font = { bold: true, color: { argb: 'FFFFFFFF' } }
        wsBovedas.getRow(1).fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF18181B' } }
        wsBovedas.getRow(1).alignment = { vertical: 'middle', horizontal: 'center' }

        if (payload.bovedas && payload.bovedas.length > 0) {
            payload.bovedas.forEach((w: any, idx: number) => {
                const row = idx + 2
                wsBovedas.getCell(`A${row}`).value = w.name
                wsBovedas.getCell(`B${row}`).value = w.Ingresos || 0
                wsBovedas.getCell(`C${row}`).value = w.Egresos || 0

                ;['A','B','C'].forEach(col => {
                    const c = wsBovedas.getCell(`${col}${row}`)
                    c.border = { top: {style:'thin'}, bottom: {style:'thin'}, left: {style:'thin'}, right: {style:'thin'} }
                    if (col !== 'A') c.numFmt = '"$"#,##0.00'
                })
            })

            // DataBars para Ingresos (Verde)
            ;(wsBovedas as any).addConditionalFormatting({
                ref: `B2:B${payload.bovedas.length + 1}`,
                rules: [{ type: 'dataBar', cfvo: [{ type: 'min' }, { type: 'max' }], gradient: true, color: { argb: 'FF10B981' } }]
            })

            // DataBars para Egresos (Rojo)
            ;(wsBovedas as any).addConditionalFormatting({
                ref: `C2:C${payload.bovedas.length + 1}`,
                rules: [{ type: 'dataBar', cfvo: [{ type: 'min' }, { type: 'max' }], gradient: true, color: { argb: 'FFEF4444' } }]
            })
        }

        // HOJA 3: BITÁCORA
        const wsBitacora = workbook.addWorksheet('Bitácora Inmutable', { views: [{ state: 'frozen', ySplit: 1 }] })
        wsBitacora.columns = [
            { header: 'ID Tracking', key: 'id', width: 15 },
            { header: 'Fecha Real', key: 'date', width: 15 },
            { header: 'Sentido', key: 'type', width: 15 },
            { header: 'Monto Original', key: 'amount', width: 20 },
            { header: 'Moneda Orig.', key: 'currency', width: 15 },
            { header: 'Conversión', key: 'conv', width: 20 },
            { header: 'Referencia', key: 'desc', width: 40 },
            { header: 'Bóveda', key: 'wallet', width: 25 },
            { header: 'Categoría', key: 'cat', width: 25 },
            { header: 'Importancia', key: 'imp', width: 20 },
        ]

        wsBitacora.getRow(1).font = { bold: true, color: { argb: 'FFFFFFFF' } }
        wsBitacora.getRow(1).fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF18181B' } }
        wsBitacora.getRow(1).alignment = { vertical: 'middle', horizontal: 'center' }

        if (payload.bitacora && payload.bitacora.length > 0) {
            payload.bitacora.forEach((e: any, idx: number) => {
                const row = idx + 2
                wsBitacora.getCell(`A${row}`).value = e.id
                wsBitacora.getCell(`B${row}`).value = e.date
                wsBitacora.getCell(`C${row}`).value = e.type
                wsBitacora.getCell(`D${row}`).value = Number(e.amount)
                wsBitacora.getCell(`E${row}`).value = e.currency
                wsBitacora.getCell(`F${row}`).value = Number(e.conv)
                wsBitacora.getCell(`G${row}`).value = e.desc
                wsBitacora.getCell(`H${row}`).value = e.wallet
                wsBitacora.getCell(`I${row}`).value = e.cat
                wsBitacora.getCell(`J${row}`).value = e.imp

                wsBitacora.getCell(`D${row}`).numFmt = '#,##0.00'
                wsBitacora.getCell(`F${row}`).numFmt = '"$"#,##0.00'
            })

            // Colorizar Filas Eliminables
            ;(wsBitacora as any).addConditionalFormatting({
                ref: `A2:J${payload.bitacora.length + 1}`,
                rules: [{
                    type: 'expression',
                    priority: 1,
                    formulae: ['=$J2="ELIMINABLE"'],
                    style: { fill: { type: 'pattern', pattern: 'solid', bgColor: { argb: 'FFFFCCCC' } }, font: { color: { argb: 'FF990000' } } }
                }]
            })
        }

        const buffer = await workbook.xlsx.writeBuffer()

        return new NextResponse(buffer, {
            headers: {
                'Content-Disposition': `attachment; filename="Diagnostic_Premium_${format(new Date(), 'yyyy-MM-dd')}.xlsx"`,
                'Content-Type': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
            }
        })
    } catch (error) {
        console.error("Error generating massive excel:", error)
        return new NextResponse(JSON.stringify({ error: 'Fallo al procesar archivo Excel' }), { 
            status: 500, headers: { 'Content-Type': 'application/json' } 
        })
    }
}
