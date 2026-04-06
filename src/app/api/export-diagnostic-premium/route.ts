import { NextResponse } from 'next/server'
import path from 'path'
import fs from 'fs'
// @ts-ignore
import XlsxPopulate from 'xlsx-populate'
import { format } from 'date-fns'

export async function POST(request: Request) {
    try {
        const payload = await request.json()
        const templatePath = path.join(process.cwd(), 'public', 'excel', 'diagnostic_template.xlsx')

        // Verificar existencia del template
        if (!fs.existsSync(templatePath)) {
            return new NextResponse(JSON.stringify({ 
                error: 'Template no encontrado. Por favor, asegúrese de crear el archivo diagnostic_template.xlsx en la carpeta public/excel/ con las hojas requeridas.' 
            }), { status: 404, headers: { 'Content-Type': 'application/json' } })
        }

        // Cargar el libro maestro preestablecido (para no romper gráficos nativos)
        const workbook = await XlsxPopulate.fromFileAsync(templatePath)

        // Asumimos que el template tiene tres hojas principales
        const validSheets = workbook.sheets().map((s: any) => s.name())
        
        // --- 1. Resumen Directivo (Hoja: Resumen o Flujo Consolidado) ---
        const wsResumen = workbook.sheet("Resumen") || workbook.sheet(0)
        
        // Puntos de inyección preestablecidos (Por convención, inyectaremos desde B2 hacia abajo)
        // Flujo Consolidado Base
        wsResumen.cell("B2").value(payload.resumen.totalIngresos || 0)
        wsResumen.cell("B3").value(payload.resumen.totalGastos || 0)
        wsResumen.cell("B4").value(payload.resumen.capitalLibre || 0)
        wsResumen.cell("B5").value(payload.resumen.eliminable || 0)

        // Rellenar Termografía de Categorías en el Resumen (Alineación D2 en adelante)
        if (payload.categorias && Array.isArray(payload.categorias)) {
            let row = 2
            for (const cat of payload.categorias) {
                wsResumen.cell(`D${row}`).value(cat.name)
                wsResumen.cell(`E${row}`).value(cat.value)
                row++
            }
            // Limpiar remanentes por si había data vieja (opcional, pero buena práctica)
            while (row <= 20) {
                wsResumen.cell(`D${row}`).value("")
                wsResumen.cell(`E${row}`).value("")
                row++
            }
        }

        // --- 2. Bóvedas ---
        const wsBovedas = workbook.sheet("Bóvedas") || workbook.sheets()[1]
        if (wsBovedas && payload.bovedas) {
            let rowIdx = 2
            for (const w of payload.bovedas) {
                wsBovedas.cell(`A${rowIdx}`).value(w.name)
                wsBovedas.cell(`B${rowIdx}`).value(w.Ingresos || 0)
                wsBovedas.cell(`C${rowIdx}`).value(w.Egresos || 0)
                rowIdx++
            }
            while(rowIdx <= 50) {
                wsBovedas.cell(`A${rowIdx}`).value("")
                wsBovedas.cell(`B${rowIdx}`).value("")
                wsBovedas.cell(`C${rowIdx}`).value("")
                rowIdx++
            }
        }

        // --- 3. Bitácora ---
        const wsBitacora = workbook.sheet("Bitacora") || workbook.sheets()[2]
        if (wsBitacora && payload.bitacora) {
            let row = 2
            for (const e of payload.bitacora) {
                wsBitacora.cell(`A${row}`).value(e.id)
                wsBitacora.cell(`B${row}`).value(e.date)
                wsBitacora.cell(`C${row}`).value(e.type)
                wsBitacora.cell(`D${row}`).value(e.amount)
                wsBitacora.cell(`E${row}`).value(e.currency)
                wsBitacora.cell(`F${row}`).value(e.conv)
                wsBitacora.cell(`G${row}`).value(e.desc)
                wsBitacora.cell(`H${row}`).value(e.wallet)
                wsBitacora.cell(`I${row}`).value(e.cat)
                wsBitacora.cell(`J${row}`).value(e.imp)
                row++
            }
            // Opcional: Si usamos una tabla Excel nativa, no sobrepasar el rango
        }

        const buffer = await workbook.outputAsync()

        return new NextResponse(buffer, {
            headers: {
                'Content-Disposition': `attachment; filename="Diagnostic_Premium_${format(new Date(), 'yyyy-MM-dd')}.xlsx"`,
                'Content-Type': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
            }
        })
    } catch (error) {
        console.error("Error generating master excel:", error)
        return new NextResponse(JSON.stringify({ error: 'Fallo catastrófico al procesar el Excel' }), { 
            status: 500, headers: { 'Content-Type': 'application/json' } 
        })
    }
}
