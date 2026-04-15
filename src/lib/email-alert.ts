import nodemailer from 'nodemailer'

<<<<<<< HEAD
const LOGO_URL = 'https://www.pragma.investments/logo.png'
const DASHBOARD_URL = 'https://www.pragma.investments/dashboard'

function createTransporter() {
    return nodemailer.createTransport({
        service: 'gmail',
        auth: {
            user: process.env.EMAIL_USER,
            pass: process.env.EMAIL_PASS,
        },
    })
}

function emailHeader(badgeText: string) {
    return `
    <table width="100%" cellpadding="0" cellspacing="0" border="0" style="background:#09090b; border-bottom: 1px solid #1c1c1f;">
        <tr>
            <td style="padding: 26px 40px;">
                <table width="100%" cellpadding="0" cellspacing="0" border="0">
                    <tr>
                        <td style="vertical-align: middle;">
                            <span style="font-size:18px; font-weight:900; color:#ffffff; letter-spacing:-0.5px;">PRAGMA<span style="color:#6366f1;">.</span><span style="font-size:13px; font-weight:400; color:#71717a;">investments</span></span>
                        </td>
                        <td style="text-align: right; vertical-align: middle;">
                            <span style="display:inline-block; background:#1e1b4b; border:1px solid #4338ca; color:#818cf8; font-size:10px; font-weight:700; letter-spacing:2px; text-transform:uppercase; padding:5px 12px; border-radius:100px;">${badgeText}</span>
                        </td>
                    </tr>
                </table>
            </td>
        </tr>
        <tr>
            <td style="height:3px; background:#4f46e5; font-size:0; line-height:0;">&nbsp;</td>
        </tr>
    </table>`
}

function emailFooter(contextNote: string) {
    return `
    <table width="100%" cellpadding="0" cellspacing="0" border="0" style="border-top: 1px solid #1c1c1f; margin-top: 0;">
        <tr>
            <td style="padding: 28px 40px; text-align: center;">
                <span style="font-size:14px; font-weight:900; color:#3f3f46; letter-spacing:-0.5px; display:block; margin-bottom:12px;">PRAGMA<span style="color:#4338ca;">.</span>investments</span>
                <p style="margin:0 0 6px; font-size:11px; color:#52525b; line-height:1.6;">${contextNote}</p>
                <p style="margin:0; font-size:11px; color:#3f3f46;">Esta es una notificación de PRAGMA.investments.<br/>© 2026 PRAGMA.investments. Todos los derechos reservados.</p>
            </td>
        </tr>
    </table>`
}

function emailWrapper(badgeText: string, body: string, footerNote: string) {
    return `<!DOCTYPE html>
<html lang="es">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width, initial-scale=1.0"/>
<title>PRAGMA.investments</title>
</head>
<body style="margin:0; padding:0; background:#09090b; font-family: Arial, Helvetica, sans-serif;">
<table width="100%" cellpadding="0" cellspacing="0" border="0" style="background:#09090b; padding: 40px 0;">
    <tr>
        <td align="center">
            <table width="600" cellpadding="0" cellspacing="0" border="0" style="max-width:600px; width:100%; background:#0f0f11; border:1px solid #1c1c1f; border-radius:16px; overflow:hidden;">
                <tr><td>${emailHeader(badgeText)}</td></tr>
                <tr><td style="padding: 36px 40px;">${body}</td></tr>
                <tr><td>${emailFooter(footerNote)}</td></tr>
            </table>
        </td>
    </tr>
</table>
</body>
</html>`
}

function ctaButton(text: string, href: string) {
    return `
    <table width="100%" cellpadding="0" cellspacing="0" border="0">
        <tr>
            <td align="center" style="padding: 28px 0 8px;">
                <a href="${href}" style="display:inline-block; background:#4f46e5; color:#ffffff; font-size:13px; font-weight:700; letter-spacing:1.5px; text-transform:uppercase; text-decoration:none; padding:16px 40px; border-radius:8px;">${text}</a>
            </td>
        </tr>
    </table>`
}

=======
>>>>>>> parent of 7765396 (Redesign all transactional emails with logo, premium layout)
export async function sendPriceAlertEmail(
    email: string,
    name: string,
    symbol: string,
    currentPrice: number,
    targetPrice: number,
    condition: string
) {
    console.log(`[AlertEmail] Preparing to send to ${email} for ${symbol}`)
    try {
        const transporter = nodemailer.createTransport({
            service: 'gmail',
            auth: {
                user: process.env.EMAIL_USER,
                pass: process.env.EMAIL_PASS,
            },
        })

        // Clean symbol: remove exchange prefix (BINANCE:, NYSE:, etc)
        const cleanSymbol = symbol.includes(':') ? symbol.split(':')[1] : symbol;

        const conditionText = condition === 'ABOVE' ? 'superado' : 'caído por debajo de';
        const color = condition === 'ABOVE' ? '#10b981' : '#ef4444';

        const html = `
<div style="font-family: 'Inter', sans-serif; background: #050505; color: white; padding: 40px; border-radius: 20px; border: 1px solid #1f1f1f; max-width: 600px; margin: 0 auto;">
    <div style="text-align: center; margin-bottom: 30px;">
        <h1 style="color: #6366f1; margin: 0; font-size: 28px;">ALERTA DE PRECIO <span style="font-size: 26px;">PRAGMA.investments</span></h1>
        <div style="color: #6366f1; font-size: 12px; font-weight: bold; margin-top: 5px; letter-spacing: 2px;">MARKET INTELLIGENCE</div>
    </div>

    <p style="font-size: 16px; line-height: 1.6; color: #a1a1aa;">Hola <strong>${name}</strong>,</p>

    <p style="font-size: 16px; line-height: 1.6; color: #a1a1aa;">Tu alerta de mercado se ha activado. El activo <strong>${cleanSymbol}</strong> ha ${conditionText} tu precio objetivo de <strong>$${targetPrice}</strong>.</p>
    
    <div style="background: rgba(255, 255, 255, 0.03); border: 1px solid rgba(255, 255, 255, 0.1); padding: 30px; border-radius: 16px; margin: 30px 0; text-align: center;">
        <div style="font-size: 14px; color: #71717a; text-transform: uppercase; letter-spacing: 1px; margin-bottom: 10px;">PRECIO ACTUAL</div>
        <div style="font-size: 48px; font-weight: 800; color: ${color};">$${currentPrice.toFixed(2)}</div>
        <div style="margin-top: 15px; font-size: 14px; color: #a1a1aa;">
            Objetivo: <span style="color: white; font-weight: 600;">$${targetPrice.toFixed(2)}</span>
        </div>
    </div>

    <p style="font-size: 16px; line-height: 1.6; color: #a1a1aa;">Esta es tu oportunidad para tomar acción. Ingresá a la plataforma para revisar tus posiciones y operar.</p>
    
    <div style="text-align: center; margin: 40px 0;">
        <a href="https://pragma.investments/dashboard" style="background: #6366f1; color: white; padding: 16px 32px; border-radius: 12px; text-decoration: none; font-weight: 600; display: inline-block; font-size: 16px; box-shadow: 0 4px 14px 0 rgba(99, 102, 241, 0.39);">IR AL MERCADO</a>
    </div>

    <hr style="border: 0; border-top: 1px solid #1f1f1f; margin: 30px 0;" />
    <p style="font-size: 12px; color: #52525b; text-align: center; line-height: 1.5;">Has recibido esta alerta porque configuraste un aviso de precio en PRAGMA.investments.<br/>© 2026 PRAGMA.investments. Todos los derechos reservados.</p>
</div>
        `

        await transporter.sendMail({
            from: `"PRAGMA.investments Alerts" <${process.env.EMAIL_USER}>`,
            to: email,
            subject: `🚨 Alerta PRAGMA.investments: ${cleanSymbol} está en $${currentPrice.toFixed(2)}`,
            html
        })
        console.log(`[AlertEmail] Success sending to ${email}`)
        return { success: true }
    } catch (e: any) {
        console.error(`[AlertEmail] Error for ${email}:`, e.message)
        return { success: false, error: e.message }
    }
}

export async function sendPriceChangeEmail(
    email: string,
    name: string,
    newPrice: number,
    oldPrice?: number,
    quarterlyDiscount?: number
) {
    try {
        const transporter = nodemailer.createTransport({
            service: 'gmail',
            auth: {
                user: process.env.EMAIL_USER,
                pass: process.env.EMAIL_PASS,
            },
        })

        const quarterlyPrice = (newPrice * 3 * (1 - (quarterlyDiscount || 0) / 100)).toFixed(2)
        const savingsPerQuarter = (newPrice * 3 - parseFloat(quarterlyPrice)).toFixed(2)

        const html = `
<div style="font-family: 'Inter', sans-serif; background: #050505; color: white; padding: 40px; border-radius: 20px; border: 1px solid #1f1f1f; max-width: 600px; margin: 0 auto;">
    <div style="text-align: center; margin-bottom: 30px;">
        <h1 style="color: #6366f1; margin: 0; font-size: 28px;">PRAGMA.investments</h1>
        <div style="color: #6366f1; font-size: 12px; font-weight: bold; margin-top: 5px; letter-spacing: 2px;">ACTUALIZACIÓN DE PRECIOS</div>
    </div>

    <p style="font-size: 16px; line-height: 1.6; color: #a1a1aa;">Hola <strong>${name}</strong>,</p>

    <p style="font-size: 16px; line-height: 1.6; color: #a1a1aa;">Te escribimos para informarte que hemos actualizado los precios de PRAGMA.investments PRO.</p>

    <div style="background: rgba(255, 255, 255, 0.03); border: 1px solid rgba(255, 255, 255, 0.1); padding: 30px; border-radius: 16px; margin: 30px 0;">
        <div style="margin-bottom: 20px;">
            <div style="font-size: 12px; color: #71717a; text-transform: uppercase; letter-spacing: 1px; margin-bottom: 8px;">Plan Mensual</div>
            <div style="font-size: 36px; font-weight: 800; color: #10b981;">USD ${newPrice.toFixed(2)}/mes</div>
            ${oldPrice ? `<div style="font-size: 12px; color: #ef4444; margin-top: 4px;">Antes: USD ${oldPrice.toFixed(2)}</div>` : ''}
        </div>

        <div style="border-top: 1px solid rgba(255, 255, 255, 0.1); padding-top: 20px;">
            <div style="font-size: 12px; color: #71717a; text-transform: uppercase; letter-spacing: 1px; margin-bottom: 8px;">Plan Trimestral (${quarterlyDiscount}% descuento)</div>
            <div style="font-size: 24px; font-weight: 800; color: #3b82f6;">USD ${quarterlyPrice}/3 meses</div>
            <div style="font-size: 12px; color: #10b981; margin-top: 8px;">Ahorras USD ${savingsPerQuarter} vs pago mensual</div>
        </div>
    </div>

    <p style="font-size: 14px; line-height: 1.6; color: #a1a1aa;">Tu próximo cobro reflejará estos nuevos precios. No hay cambios en tu suscripción actual, solo queremos mantente informado.</p>

    <div style="text-align: center; margin: 40px 0;">
        <a href="https://www.pragma.investments/dashboard" style="background: #6366f1; color: white; padding: 16px 32px; border-radius: 12px; text-decoration: none; font-weight: 600; display: inline-block; font-size: 16px; box-shadow: 0 4px 14px 0 rgba(99, 102, 241, 0.39);">IR AL DASHBOARD</a>
    </div>

    <hr style="border: 0; border-top: 1px solid #1f1f1f; margin: 30px 0;" />
    <p style="font-size: 12px; color: #52525b; text-align: center; line-height: 1.5;">Esta es una notificación de PRAGMA.investments.<br/>© 2026 PRAGMA.investments. Todos los derechos reservados.</p>
</div>`

        await transporter.sendMail({
            from: `"PRAGMA.investments" <${process.env.EMAIL_USER}>`,
            to: email,
            subject: `💰 Actualización de precios PRAGMA.investments PRO`,
            html
        })
        console.log(`[PriceChangeEmail] Sent to ${email}`)
        return { success: true }
    } catch (e: any) {
        console.error(`[PriceChangeEmail] Error for ${email}:`, e.message)
        return { success: false, error: e.message }
    }
}

export async function sendBackupEmail(
    email: string,
    name: string,
    csvContent: string,
    date: string,
    transactionCount: number
) {
    try {
        const transporter = nodemailer.createTransport({
            service: 'gmail',
            auth: {
                user: process.env.EMAIL_USER,
                pass: process.env.EMAIL_PASS,
            },
        })

        const html = `
<div style="font-family: 'Inter', sans-serif; background: #050505; color: white; padding: 40px; border-radius: 20px; border: 1px solid #1f1f1f; max-width: 600px; margin: 0 auto;">
    <div style="text-align: center; margin-bottom: 30px;">
        <h1 style="color: #6366f1; margin: 0; font-size: 28px;">PRAGMA.investments</h1>
        <div style="color: #6366f1; font-size: 12px; font-weight: bold; margin-top: 5px; letter-spacing: 2px;">BACKUP MENSUAL</div>
    </div>

    <p style="font-size: 16px; line-height: 1.6; color: #a1a1aa;">Hola <strong style="color: white;">${name}</strong>,</p>
    <p style="font-size: 16px; line-height: 1.6; color: #a1a1aa;">Tu backup automático de <strong style="color: white;">${date}</strong> está listo. Adjuntamos el historial completo de tus operaciones en formato CSV.</p>

    <div style="background: rgba(255, 255, 255, 0.03); border: 1px solid rgba(255, 255, 255, 0.1); padding: 24px; border-radius: 16px; margin: 30px 0; text-align: center;">
        <div style="font-size: 14px; color: #71717a; text-transform: uppercase; letter-spacing: 1px; margin-bottom: 8px;">OPERACIONES EXPORTADAS</div>
        <div style="font-size: 40px; font-weight: 800; color: #10b981;">${transactionCount}</div>
    </div>

    <p style="font-size: 14px; color: #52525b;">El archivo <strong>pragma_backup_${date}.csv</strong> está adjunto a este correo. Podés reimportarlo en cualquier momento desde Configuración → Gestión de Datos.</p>

    <hr style="border: 0; border-top: 1px solid #1f1f1f; margin: 30px 0;" />
    <p style="font-size: 12px; color: #52525b; text-align: center;">Has activado el backup automático mensual en PRAGMA.investments.<br/>© 2026 PRAGMA.investments. Todos los derechos reservados.</p>
</div>`

        await transporter.sendMail({
            from: `"PRAGMA.investments" <${process.env.EMAIL_USER}>`,
            to: email,
            subject: `📦 Backup PRAGMA.investments — ${date}`,
            html,
            attachments: [{
                filename: `pragma_backup_${date}.csv`,
                content: csvContent,
                contentType: 'text/csv',
            }]
        })
        return { success: true }
    } catch (e: any) {
        console.error(`[BackupEmail] Error for ${email}:`, e.message)
        return { success: false, error: e.message }
    }
}
