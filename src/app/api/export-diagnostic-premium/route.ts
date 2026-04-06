import { NextResponse } from 'next/server'
import path from 'path'
import fs from 'fs'
// @ts-ignore
import XlsxPopulate from 'xlsx-populate'
import { format } from 'date-fns'
// @ts-ignore
import xlsxChart from 'xlsx-chart'

const generateBaseChartBuffer = (payload: any): Promise<Buffer> => {
    return new Promise((resolve, reject) => {
        try {
            const chartGen = new xlsxChart()
            const fields: string[] = []
            const dataObj: any = {}
            
            if (payload.categorias && payload.categorias.length > 0) {
                payload.categorias.forEach((c: any) => {
                    fields.push(c.name)
                    dataObj[c.name] = c.value > 0 ? c.value : 0
                })
            } else {
                fields.push('Sin Fugas')
                dataObj['Sin Fugas'] = 1
            }

            const opts = {
                chart: 'pie',
                titles: ['Fugas de Capital (ARS)'],
                fields: fields,
                data: {
                    'Fugas de Capital (ARS)': dataObj
                }
            }
            
            chartGen.generate(opts, (err: any, data: Buffer) => {
                if (err) reject(err)
                else resolve(data)
            })
        } catch(e) {
            reject(e)
        }
    })
}

export async function POST(request: Request) {
    try {
        const payload = await request.json()
        const templatePath = path.join(process.cwd(), 'public', 'excel', 'diagnostic_template.xlsx')
        const hasTemplate = fs.existsSync(templatePath)

        let workbook;
        if (hasTemplate) {
            workbook = await XlsxPopulate.fromFileAsync(templatePath)
        } else {
            // MAGIA AUTOMÁTICA: Si no hay template, generamos el gráfico nativo en RAW
            const chartBuffer = await generateBaseChartBuffer(payload)
            workbook = await XlsxPopulate.fromDataAsync(chartBuffer)
            
            // Renombrar la hoja del Gráfico Puro
            const wsChart = workbook.sheet("Chart")
            if (wsChart) wsChart.name("Gráfico Categorías")

            const wsResumen = workbook.sheet("Table")
            if (wsResumen) wsResumen.name("Resumen")

            // Formato de tabla Termografía (A1:B...) generada por xlsx-chart
            const styleHeader = (sheet: any, range: string) => {
                sheet.range(range).style({
                    fill: "18181b",
                    fontColor: "ffffff",
                    bold: true,
                    border: true,
                    verticalAlignment: "center",
                    horizontalAlignment: "center"
                })
            }

            wsResumen.column("A").width(25)
            wsResumen.column("B").width(20)
            wsResumen.column("D").width(25)
            wsResumen.column("E").width(20)

            styleHeader(wsResumen, "A1:B1")
            const rows = payload.categorias && payload.categorias.length > 0 ? payload.categorias.length : 1
            wsResumen.range(`A2:B${rows+1}`).style({ border: true })
            wsResumen.range(`B2:B${rows+1}`).style({ numberFormat: "$#,##0.00" })

            // Inject manual resumen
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
            
            wsResumen.range("D3:E6").style({ border: true })
            wsResumen.range("E3:E6").style({ numberFormat: "$#,##0.00" })

            workbook.addSheet("Bóvedas")
            workbook.addSheet("Bitacora")

            const wsBovedas = workbook.sheet("Bóvedas")
            wsBovedas.column("A").width(30)
            wsBovedas.column("B").width(20)
            wsBovedas.column("C").width(20)
            wsBovedas.cell("A1").value("Bóveda")
            wsBovedas.cell("B1").value("Total Ingresos")
            wsBovedas.cell("C1").value("Total Egresos")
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

            const wsBitacora = workbook.sheet("Bitacora")
            const bitacoraHeaders = ["ID Tracking", "Fecha Real", "Sentido", "Monto", "Moneda", "Conversión", "Referencia", "Bóveda", "Categoría", "Importancia"]
            ["A","B","C","D","E","F","G","H","I","J"].forEach((col, i) => {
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
                    wsBitacora.cell(`J${row}`).value(e.imp)
                    row++
                }
                if (row > 2) wsBitacora.range(`A2:J${row-1}`).style({ border: true, verticalAlignment: "center" })
            }
        }

        if (hasTemplate) {
            // Lógica de inyección directa para Template Maestro
            const wsResumen = workbook.sheet("Resumen") || workbook.sheet(0)
            wsResumen.cell("B2").value(payload.resumen.totalIngresos || 0)
            wsResumen.cell("B3").value(payload.resumen.totalGastos || 0)
            wsResumen.cell("B4").value(payload.resumen.capitalLibre || 0)
            wsResumen.cell("B5").value(payload.resumen.eliminable || 0)

            if (payload.categorias) {
                let row = 2
                for (const cat of payload.categorias) {
                    wsResumen.cell(`D${row}`).value(cat.name)
                    wsResumen.cell(`E${row}`).value(cat.value)
                    row++
                }
            }

            const wsBovedas = workbook.sheet("Bóvedas") || workbook.sheets()[1]
            if (wsBovedas && payload.bovedas) {
                let rowIdx = 2
                for (const w of payload.bovedas) {
                    wsBovedas.cell(`A${rowIdx}`).value(w.name)
                    wsBovedas.cell(`B${rowIdx}`).value(w.Ingresos || 0)
                    wsBovedas.cell(`C${rowIdx}`).value(w.Egresos || 0)
                    rowIdx++
                }
            }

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
            }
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
        return new NextResponse(JSON.stringify({ error: 'Fallo al procesar archivo Excel' }), { 
            status: 500, headers: { 'Content-Type': 'application/json' } 
        })
    }
}
