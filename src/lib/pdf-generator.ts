import * as htmlToImage from 'html-to-image'
import { jsPDF } from 'jspdf'
import { format } from 'date-fns'
import { es } from 'date-fns/locale'

interface GeneratePDFOptions {
    elementId: string
    filenamePrefix?: string
    theme?: 'dark' | 'light'
}

export async function generateDashboardPDF({
    elementId,
    filenamePrefix = 'PRAGMA_Report',
    theme = 'dark'
}: GeneratePDFOptions): Promise<void> {
    const element = document.getElementById(elementId)
    if (!element) {
        throw new Error(`Element with id ${elementId} not found`)
    }

    try {
        // 1. Capture the DOM element as a canvas
        // Our new template is fixed at 1000px wide for optimal A4 portrait resolution
        const dataUrl = await htmlToImage.toPng(element, {
            pixelRatio: 2, // 2x scale for crispness
            backgroundColor: '#09090b', // Force PRAGMA dark theme for the report
            // Bypass the internal webfont parsing that crashes on complex or unresolvable fonts
            fontEmbedCSS: '', 
            skipFonts: true,
            // Fallback for failed external images (CORS/404s)
            imagePlaceholder: 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII=',
            // @ts-ignore
            onImageErrorHandler: (e) => {
                console.warn('html-to-image replaced a broken image:', e)
            },
            filter: (node) => {
                return node.tagName !== 'IFRAME';
            },
            style: {
                width: '1000px',
                height: 'auto',
                opacity: '1',
                transform: 'none'
            }
        })
        
        // 2. Setup jsPDF (A4 size is 210mm x 297mm)
        const pdf = new jsPDF({
            orientation: 'portrait',
            unit: 'mm',
            format: 'a4'
        })

        const pdfWidth = pdf.internal.pageSize.getWidth()
        const pdfHeight = pdf.internal.pageSize.getHeight()
        
        // 3. Paint the entire A4 PDF background with the Pragma Dark Theme color
        pdf.setFillColor(9, 9, 11) // #09090b
        pdf.rect(0, 0, pdfWidth, pdfHeight, 'F')
        
        // 4. Calculate image dimensions to fit the page horizontally (bleeding edge)
        const imgProps = pdf.getImageProperties(dataUrl)
        const imgHeight = (imgProps.height * pdfWidth) / imgProps.width
        
        // 5. Add the image covering the full width (0 margins)
        pdf.addImage(dataUrl, 'PNG', 0, 0, pdfWidth, imgHeight)

        // 6. Save the PDF
        const safeDate = format(new Date(), 'yyyy-MM-dd_HHmm')
        pdf.save(`${filenamePrefix}_${safeDate}.pdf`)
        
    } catch (error) {
        console.error('Error generating PDF report:', error)
        throw error
    }
}
