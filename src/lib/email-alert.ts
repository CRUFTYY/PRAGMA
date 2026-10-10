import nodemailer from 'nodemailer'

const DASHBOARD_URL = 'https://pragma.investments/dashboard'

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
<body style="margin:0; padding:0; background:#09090b; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Helvetica, sans-serif;">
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
        const transporter = createTransporter()
        const cleanSymbol = symbol.includes(':') ? symbol.split(':')[1] : symbol
        const conditionText = condition === 'ABOVE' ? 'superado' : 'caído por debajo de'
        const color = condition === 'ABOVE' ? '#10b981' : '#ef4444'

        const body = `
            <p style="font-size:16px; line-height:1.6; color:#a1a1aa; margin:0 0 20px;">Hola <strong style="color:#fff;">${name}</strong>,</p>
            <p style="font-size:16px; line-height:1.6; color:#a1a1aa; margin:0 0 24px;">Tu alerta de mercado se activó. <strong style="color:#fff;">${cleanSymbol}</strong> ha ${conditionText} tu precio objetivo de <strong style="color:#fff;">$${targetPrice.toFixed(2)}</strong>.</p>
            <table width="100%" cellpadding="0" cellspacing="0" border="0" style="background:rgba(255,255,255,0.03); border:1px solid rgba(255,255,255,0.1); border-radius:12px; margin-bottom:24px;">
                <tr><td style="padding:28px; text-align:center;">
                    <div style="font-size:12px; color:#71717a; text-transform:uppercase; letter-spacing:1px; margin-bottom:8px;">PRECIO ACTUAL</div>
                    <div style="font-size:44px; font-weight:800; color:${color};">$${currentPrice.toFixed(2)}</div>
                    <div style="margin-top:12px; font-size:13px; color:#a1a1aa;">Objetivo: <span style="color:#fff; font-weight:600;">$${targetPrice.toFixed(2)}</span></div>
                </td></tr>
            </table>
            ${ctaButton('Ir al dashboard', DASHBOARD_URL)}`

        const html = emailWrapper('Alerta de Precio', body, 'Recibiste esta alerta porque configuraste un aviso de precio en PRAGMA.investments.')

        await transporter.sendMail({
            from: `"PRAGMA.investments Alerts" <${process.env.EMAIL_USER}>`,
            to: email,
            subject: `Alerta PRAGMA: ${cleanSymbol} está en $${currentPrice.toFixed(2)}`,
            html,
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
        const transporter = createTransporter()
        const quarterlyPrice = (newPrice * 3 * (1 - (quarterlyDiscount || 0) / 100)).toFixed(2)
        const savingsPerQuarter = (newPrice * 3 - parseFloat(quarterlyPrice)).toFixed(2)

        const body = `
            <p style="font-size:16px; line-height:1.6; color:#a1a1aa; margin:0 0 20px;">Hola <strong style="color:#fff;">${name}</strong>,</p>
            <p style="font-size:16px; line-height:1.6; color:#a1a1aa; margin:0 0 24px;">Actualizamos los precios de PRAGMA.investments PRO.</p>
            <table width="100%" cellpadding="0" cellspacing="0" border="0" style="background:rgba(255,255,255,0.03); border:1px solid rgba(255,255,255,0.1); border-radius:12px; margin-bottom:24px;">
                <tr><td style="padding:28px;">
                    <div style="margin-bottom:20px;">
                        <div style="font-size:11px; color:#71717a; text-transform:uppercase; letter-spacing:1px; margin-bottom:6px;">Plan Mensual</div>
                        <div style="font-size:34px; font-weight:800; color:#10b981;">USD ${newPrice.toFixed(2)}<span style="font-size:14px; font-weight:400; color:#71717a;">/mes</span></div>
                        ${oldPrice ? `<div style="font-size:12px; color:#ef4444; margin-top:4px;">Antes: USD ${oldPrice.toFixed(2)}</div>` : ''}
                    </div>
                    <div style="border-top:1px solid rgba(255,255,255,0.08); padding-top:20px;">
                        <div style="font-size:11px; color:#71717a; text-transform:uppercase; letter-spacing:1px; margin-bottom:6px;">Plan Trimestral (${quarterlyDiscount}% descuento)</div>
                        <div style="font-size:24px; font-weight:800; color:#3b82f6;">USD ${quarterlyPrice}<span style="font-size:13px; font-weight:400; color:#71717a;">/3 meses</span></div>
                        <div style="font-size:12px; color:#10b981; margin-top:6px;">Ahorrás USD ${savingsPerQuarter} vs pago mensual</div>
                    </div>
                </td></tr>
            </table>
            <p style="font-size:13px; line-height:1.6; color:#71717a; margin:0 0 8px;">Tu próximo cobro reflejará estos precios. No hay cambios en tu suscripción actual.</p>
            ${ctaButton('Ir al dashboard', DASHBOARD_URL)}`

        const html = emailWrapper('Actualización de Precios', body, 'Recibiste este email porque tenés una suscripción activa en PRAGMA.investments.')

        await transporter.sendMail({
            from: `"PRAGMA.investments" <${process.env.EMAIL_USER}>`,
            to: email,
            subject: `Actualización de precios PRAGMA.investments PRO`,
            html,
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
        const transporter = createTransporter()

        const body = `
            <p style="font-size:16px; line-height:1.6; color:#a1a1aa; margin:0 0 20px;">Hola <strong style="color:#fff;">${name}</strong>,</p>
            <p style="font-size:16px; line-height:1.6; color:#a1a1aa; margin:0 0 24px;">Tu backup automático de <strong style="color:#fff;">${date}</strong> está listo. El historial completo de tus operaciones está adjunto en formato CSV.</p>
            <table width="100%" cellpadding="0" cellspacing="0" border="0" style="background:rgba(255,255,255,0.03); border:1px solid rgba(255,255,255,0.1); border-radius:12px; margin-bottom:24px;">
                <tr><td style="padding:28px; text-align:center;">
                    <div style="font-size:11px; color:#71717a; text-transform:uppercase; letter-spacing:1px; margin-bottom:8px;">Operaciones exportadas</div>
                    <div style="font-size:44px; font-weight:800; color:#10b981;">${transactionCount}</div>
                </td></tr>
            </table>
            <p style="font-size:13px; color:#52525b; margin:0;">El archivo <strong style="color:#71717a;">pragma_backup_${date}.csv</strong> está adjunto. Podés reimportarlo desde Configuración → Gestión de Datos.</p>`

        const html = emailWrapper('Backup Mensual', body, 'Activaste el backup automático mensual en PRAGMA.investments.')

        await transporter.sendMail({
            from: `"PRAGMA.investments" <${process.env.EMAIL_USER}>`,
            to: email,
            subject: `Backup PRAGMA.investments — ${date}`,
            html,
            attachments: [{
                filename: `pragma_backup_${date}.csv`,
                content: csvContent,
                contentType: 'text/csv',
            }],
        })
        return { success: true }
    } catch (e: any) {
        console.error(`[BackupEmail] Error for ${email}:`, e.message)
        return { success: false, error: e.message }
    }
}
