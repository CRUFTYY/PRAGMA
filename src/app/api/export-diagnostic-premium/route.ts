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

        if (!fs.existsSync(templatePath)) {
            return new NextResponse(JSON.stringify({ error: 'System Error: Template not found' }), { status: 500 })
        }

        const workbook = await XlsxPopulate.fromFileAsync(templatePath)

        // 0. Renombrar la hoja principal del gráfico sin romper referencias
        const wsChart = workbook.sheet("Chart")
        if (wsChart) wsChart.name("Termografía (Gráfico)")

        // 1. Configurar Hoja Base (Resumen y Gráfico)
        // CRÍTICO: ¡NO RENOMBRAR "Table"! El XML interno del Gráfico apunta estáticamente a esta hoja.
        const wsResumen = workbook.sheet("Table") || workbook.sheet(0)

        // Formato Cabecera
        const styleHeader = (sheet: any, range: string) => {
            sheet.range(range).style({
                fill: "18181b", fontColor: "ffffff", bold: true, border: true,
                verticalAlignment: "center", horizontalAlignment: "center"
            })
        }

        wsResumen.column("A").width(30)
        wsResumen.column("B").width(25)
        wsResumen.column("D").width(30)
        wsResumen.column("E").width(25)

        wsResumen.cell("A1").value("Termografía de Categorías")
        wsResumen.cell("B1").value("Impacto Termográfico")
        styleHeader(wsResumen, "A1:B1")

        // Limpiar las 10 categorías pre-insertadas en el template
        for (let i = 2; i <= 11; i++) {
            wsResumen.cell(`A${i}`).value("")
            wsResumen.cell(`B${i}`).value(0)
        }

        // Inyectar datos reales al Gráfico Circular
        let maxCats = payload.categorias ? Math.min(payload.categorias.length, 10) : 0
        if (maxCats > 0) {
            for (let i = 0; i < maxCats; i++) {
                const cat = payload.categorias[i]
                wsResumen.cell(`A${i+2}`).value(cat.name)
                wsResumen.cell(`B${i+2}`).value(cat.value)
            }
        } else {
            wsResumen.cell("A2").value("Sin Fugas")
            wsResumen.cell("B2").value(1)
            maxCats = 1
        }
        wsResumen.range(`A2:B11`).style({ border: true })
        wsResumen.range(`B2:B11`).style({ numberFormat: "$#,##0.00" })

        // Inyectar Métricas Globales
        wsResumen.cell("D2").value("Métricas Globales (Resumen)")
        styleHeader(wsResumen, "D2:E2")

        wsResumen.cell("D3").value("Total Ingresos")
        wsResumen.cell("E3").value(payload.resumen.totalIngresos || 0)
        wsResumen.cell("D4").value("Total Egresos")
        wsResumen.cell("E4").value(payload.resumen.totalGastos || 0)
        wsResumen.cell("D5").value("Capital Libre")
        wsResumen.cell("E5").value(payload.resumen.capitalLibre || 0)
        wsResumen.cell("D6").value("Fugas Eliminables")
        wsResumen.cell("E6").value(payload.resumen.eliminable || 0)
        
        wsResumen.range("D3:D6").style({ border: true })
        wsResumen.range("E3:E6").style({ border: true, numberFormat: "$#,##0.00" })

        // 2. Crear Hoja Bóvedas
        workbook.addSheet("Topografía de Bóvedas")
        const wsBovedas = workbook.sheet("Topografía de Bóvedas")
        wsBovedas.column("A").width(30)
        wsBovedas.column("B").width(25)
        wsBovedas.column("C").width(25)
        wsBovedas.cell("A1").value("Bóveda Registral")
        wsBovedas.cell("B1").value("Dinámica de Ingreso")
        wsBovedas.cell("C1").value("Fricción de Egreso")
        styleHeader(wsBovedas, "A1:C1")

        if (payload.bovedas) {
            let rowIdx = 2
            for (const w of payload.bovedas) {
                wsBovedas.cell(`A${rowIdx}`).value(w.name)
                wsBovedas.cell(`B${rowIdx}`).value(w.Ingresos || 0).style({ numberFormat: "$#,##0.00" })
                wsBovedas.cell(`C${rowIdx}`).value(w.Egresos || 0).style({ numberFormat: "$#,##0.00" })
                rowIdx++
            }
            if (rowIdx > 2) wsBovedas.range(`A2:C${rowIdx-1}`).style({ border: true })
        }

        // 3. Crear Hoja Bitácora
        workbook.addSheet("Bitácora Inmutable")
        const wsBitacora = workbook.sheet("Bitácora Inmutable")
        const bitacoraHeaders = ["ID Tracking", "Fecha Real", "Sentido", "Monto Orig.", "Moneda Orig.", "Conversión", "Referencia", "Bóveda", "Categoría", "Importancia"]
        const cols = ["A","B","C","D","E","F","G","H","I","J"]
        cols.forEach((col, i) => {
            wsBitacora.column(col).width(col === "G" ? 40 : 18)
            wsBitacora.cell(`${col}1`).value(bitacoraHeaders[i])
        })
        styleHeader(wsBitacora, "A1:J1")

        if (payload.bitacora) {
            let row = 2
            for (const e of payload.bitacora) {
                wsBitacora.cell(`A${row}`).value(e.id)
                wsBitacora.cell(`B${row}`).value(e.date)
                wsBitacora.cell(`C${row}`).value(e.type)
                wsBitacora.cell(`D${row}`).value(e.amount).style({ numberFormat: "#,##0.00" })
                wsBitacora.cell(`E${row}`).value(e.currency)
                wsBitacora.cell(`F${row}`).value(e.conv).style({ numberFormat: "$#,##0.00" })
                wsBitacora.cell(`G${row}`).value(e.desc)
                wsBitacora.cell(`H${row}`).value(e.wallet)
                wsBitacora.cell(`I${row}`).value(e.cat)
                
                const impCell = wsBitacora.cell(`J${row}`)
                impCell.value(e.imp)
                if (e.imp === "ELIMINABLE") {
                    impCell.style({ fill: "FFCCCC", fontColor: "990000" })
                }
                row++
            }
            if (row > 2) wsBitacora.range(`A2:J${row-1}`).style({ border: true, verticalAlignment: "center" })
        }

        const buffer = await workbook.outputAsync()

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
