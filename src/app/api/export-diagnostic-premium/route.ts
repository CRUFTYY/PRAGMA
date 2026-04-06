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
        if (wsChart) wsChart.name("Analítica Visual (3 Gráficos)")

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

        wsResumen.column("A").width(35)
        wsResumen.column("B").width(25)
        wsResumen.column("C").width(25)
        wsResumen.column("D").width(25)
        wsResumen.column("F").width(25)
        wsResumen.column("G").width(25)

        wsResumen.cell("A1").value("Dimensión Analítica")
        wsResumen.cell("B1").value("Impacto Termográfico")
        wsResumen.cell("C1").value("Ingresos Acumulados")
        wsResumen.cell("D1").value("Fricción (Egresos)")
        styleHeader(wsResumen, "A1:D1")

        // Limpiar completamente la matriz de soporte gráfico (20 filas)
        for (let i = 2; i <= 21; i++) {
            wsResumen.cell(`A${i}`).value("VACÍO")
            wsResumen.cell(`B${i}`).value(0)
            wsResumen.cell(`C${i}`).value(0)
            wsResumen.cell(`D${i}`).value(0)
        }

        // Inyectar datos de Categorías para el Gráfico 1 (Filas 2-11, Columna B)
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
        }

        // Inyectar datos de Bóvedas para Gráficos 2 y 3 (Filas 12-21, Columnas C y D)
        let maxBovs = payload.bovedas ? Math.min(payload.bovedas.length, 10) : 0
        if (maxBovs > 0) {
            for (let i = 0; i < maxBovs; i++) {
                const w = payload.bovedas[i]
                wsResumen.cell(`A${i+12}`).value(w.name)
                wsResumen.cell(`C${i+12}`).value(w.Ingresos || 0)
                wsResumen.cell(`D${i+12}`).value(w.Egresos || 0)
            }
        } else {
            wsResumen.cell("A12").value("Sin Bóvedas")
            wsResumen.cell("C12").value(1)
            wsResumen.cell("D12").value(1)
        }

        wsResumen.range(`A2:D21`).style({ border: true })
        wsResumen.range(`B2:D21`).style({ numberFormat: "$#,##0.00" })

        // Inyectar Métricas Globales desplazadas
        wsResumen.cell("F2").value("Métricas Globales (Resumen)")
        styleHeader(wsResumen, "F2:G2")

        wsResumen.cell("F3").value("Total Ingresos")
        wsResumen.cell("G3").value(payload.resumen.totalIngresos || 0)
        wsResumen.cell("F4").value("Total Egresos")
        wsResumen.cell("G4").value(payload.resumen.totalGastos || 0)
        wsResumen.cell("F5").value("Capital Libre")
        wsResumen.cell("G5").value(payload.resumen.capitalLibre || 0)
        wsResumen.cell("F6").value("Fugas Eliminables")
        wsResumen.cell("G6").value(payload.resumen.eliminable || 0)
        
        wsResumen.range("F3:F6").style({ border: true })
        wsResumen.range("G3:G6").style({ border: true, numberFormat: "$#,##0.00" })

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
