import nodemailer from 'nodemailer'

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
        const cleanSymbol = symbol.includes(':') ? symbol.split(':')[1] : symbol
        const conditionText = condition === 'ABOVE' ? 'superado' : 'caído por debajo de'
        const priceColor = condition === 'ABOVE' ? '#10b981' : '#ef4444'
        const conditionBadge = condition === 'ABOVE'
            ? '<span style="background:#052e16;border:1px solid #166534;color:#4ade80;font-size:10px;font-weight:700;letter-spacing:1.5px;text-transform:uppercase;padding:4px 10px;border-radius:100px;">&#9650; SUPERÓ OBJETIVO</span>'
            : '<span style="background:#2d0a0a;border:1px solid #991b1b;color:#f87171;font-size:10px;font-weight:700;letter-spacing:1.5px;text-transform:uppercase;padding:4px 10px;border-radius:100px;">&#9660; CAYÓ BAJO OBJETIVO</span>'

        const body = `
        <p style="margin:0 0 6px; font-size:15px; color:#a1a1aa;">Hola, <strong style="color:#ffffff;">${name}</strong></p>
        <p style="margin:0 0 28px; font-size:13px; color:#71717a;">Tu alerta de mercado se ha activado.</p>

        <table width="100%" cellpadding="0" cellspacing="0" border="0" style="background:#0a0a0d; border:1px solid #1c1c1f; border-radius:12px; margin-bottom:24px;">
            <tr>
                <td style="padding:28px; text-align:center; border-bottom:1px solid #1c1c1f;">
                    <p style="margin:0 0 10px; font-size:22px; font-weight:900; color:#ffffff; letter-spacing:-0.5px;">${cleanSymbol}</p>
                    ${conditionBadge}
                </td>
            </tr>
            <tr>
                <td style="padding:28px; text-align:center;">
                    <p style="margin:0 0 4px; font-size:11px; color:#52525b; letter-spacing:2px; text-transform:uppercase;">PRECIO ACTUAL</p>
                    <p style="margin:0; font-size:52px; font-weight:900; color:${priceColor}; letter-spacing:-1px; line-height:1.1;">$${currentPrice.toFixed(2)}</p>
                </td>
            </tr>
            <tr>
                <td style="padding:16px 28px 28px;">
                    <table width="100%" cellpadding="0" cellspacing="0" border="0" style="background:#18181b; border-radius:8px;">
                        <tr>
                            <td style="padding:16px; text-align:center;">
                                <p style="margin:0 0 4px; font-size:11px; color:#52525b; letter-spacing:2px; text-transform:uppercase;">PRECIO OBJETIVO</p>
                                <p style="margin:0; font-size:22px; font-weight:800; color:#ffffff;">$${targetPrice.toFixed(2)}</p>
                            </td>
                        </tr>
                    </table>
                </td>
            </tr>
        </table>

        <p style="margin:0 0 24px; font-size:14px; color:#a1a1aa; line-height:1.7;">El activo <strong style="color:#ffffff;">${cleanSymbol}</strong> ha ${conditionText} tu precio objetivo de <strong style="color:#ffffff;">$${targetPrice.toFixed(2)}</strong>. Esta es tu oportunidad para revisar tus posiciones.</p>

        ${ctaButton('Ir al mercado', DASHBOARD_URL)}`

        const html = emailWrapper('Alerta de Precio', body, 'Recibiste esta alerta porque configuraste un aviso de precio en PRAGMA.investments.')

        await createTransporter().sendMail({
            from: `"PRAGMA.investments" <${process.env.EMAIL_USER}>`,
            to: email,
            subject: `🚨 ${cleanSymbol} ha ${conditionText} tu objetivo — $${currentPrice.toFixed(2)}`,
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
        const quarterlyPrice = (newPrice * 3 * (1 - (quarterlyDiscount || 0) / 100)).toFixed(2)
        const savingsPerQuarter = (newPrice * 3 - parseFloat(quarterlyPrice)).toFixed(2)

        const body = `
        <p style="margin:0 0 6px; font-size:15px; color:#a1a1aa;">Hola, <strong style="color:#ffffff;">${name}</strong></p>
        <p style="margin:0 0 28px; font-size:13px; color:#71717a;">Hemos actualizado los precios de PRAGMA.investments PRO.</p>

        <table width="100%" cellpadding="0" cellspacing="0" border="0" style="background:#0a0a0d; border:1px solid #1c1c1f; border-radius:12px; margin-bottom:24px;">
            <tr>
                <td style="padding:28px; border-bottom:1px solid #1c1c1f;">
                    <p style="margin:0 0 6px; font-size:11px; color:#52525b; letter-spacing:2px; text-transform:uppercase;">Plan Mensual</p>
                    <p style="margin:0; font-size:40px; font-weight:900; color:#10b981; letter-spacing:-1px;">USD ${newPrice.toFixed(2)}<span style="font-size:16px; color:#52525b; font-weight:400;">/mes</span></p>
                    ${oldPrice ? `<p style="margin:8px 0 0; font-size:12px; color:#71717a;">Precio anterior: <span style="text-decoration:line-through; color:#ef4444;">USD ${oldPrice.toFixed(2)}</span></p>` : ''}
                </td>
            </tr>
            <tr>
                <td style="padding:28px;">
                    <p style="margin:0 0 6px; font-size:11px; color:#52525b; letter-spacing:2px; text-transform:uppercase;">Plan Trimestral · ${quarterlyDiscount}% descuento</p>
                    <p style="margin:0; font-size:28px; font-weight:900; color:#6366f1; letter-spacing:-0.5px;">USD ${quarterlyPrice}<span style="font-size:14px; color:#52525b; font-weight:400;">/trimestre</span></p>
                    <table cellpadding="0" cellspacing="0" border="0" style="margin-top:10px;">
                        <tr>
                            <td style="background:#052e16; border:1px solid #166534; border-radius:100px; padding:4px 12px;">
                                <span style="color:#4ade80; font-size:11px; font-weight:700;">Ahorras USD ${savingsPerQuarter} vs pago mensual</span>
                            </td>
                        </tr>
                    </table>
                </td>
            </tr>
        </table>

        <p style="margin:0 0 24px; font-size:14px; color:#a1a1aa; line-height:1.7;">Tu próximo cobro reflejará estos nuevos precios. No hay ningún cambio en tu plan actual, solo queremos mantenerte informado.</p>

        ${ctaButton('Ver mi suscripción', DASHBOARD_URL)}`

        const html = emailWrapper('Actualización de Precios', body, 'Recibiste esta notificación porque sos suscriptor activo de PRAGMA.investments PRO.')

        await createTransporter().sendMail({
            from: `"PRAGMA.investments" <${process.env.EMAIL_USER}>`,
            to: email,
            subject: `💼 Actualización de precios PRO — PRAGMA.investments`,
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
        const body = `
        <p style="margin:0 0 6px; font-size:15px; color:#a1a1aa;">Hola, <strong style="color:#ffffff;">${name}</strong></p>
        <p style="margin:0 0 28px; font-size:13px; color:#71717a;">Tu backup automático del <strong style="color:#ffffff;">${date}</strong> está listo.</p>

        <table width="100%" cellpadding="0" cellspacing="0" border="0" style="background:#0a0a0d; border:1px solid #1c1c1f; border-radius:12px; margin-bottom:24px;">
            <tr>
                <td style="padding:36px; text-align:center; border-bottom:1px solid #1c1c1f;">
                    <p style="margin:0 0 6px; font-size:11px; color:#52525b; letter-spacing:2px; text-transform:uppercase;">Operaciones exportadas</p>
                    <p style="margin:0; font-size:64px; font-weight:900; color:#10b981; letter-spacing:-2px; line-height:1;">${transactionCount}</p>
                </td>
            </tr>
            <tr>
                <td style="padding:20px 28px;">
                    <table width="100%" cellpadding="0" cellspacing="0" border="0" style="background:#18181b; border-radius:8px;">
                        <tr>
                            <td style="padding:14px 18px; vertical-align:middle;">
                                <table cellpadding="0" cellspacing="0" border="0">
                                    <tr>
                                        <td style="padding-right:12px;">
                                            <span style="display:inline-block; background:#1e1b4b; border:1px solid #4338ca; color:#818cf8; font-size:18px; padding:8px 10px; border-radius:8px;">&#128230;</span>
                                        </td>
                                        <td>
                                            <p style="margin:0; font-size:13px; font-weight:700; color:#ffffff;">pragma_backup_${date}.csv</p>
                                            <p style="margin:4px 0 0; font-size:11px; color:#52525b;">Adjunto a este correo · CSV</p>
                                        </td>
                                    </tr>
                                </table>
                            </td>
                        </tr>
                    </table>
                </td>
            </tr>
        </table>

        <p style="margin:0 0 24px; font-size:14px; color:#a1a1aa; line-height:1.7;">Podés reimportar este archivo en cualquier momento desde <strong style="color:#ffffff;">Configuración → Gestión de Datos</strong>.</p>

        ${ctaButton('Ir al dashboard', DASHBOARD_URL)}`

        const html = emailWrapper('Backup Mensual', body, 'Recibiste este backup porque activaste el respaldo automático mensual en PRAGMA.investments.')

        await createTransporter().sendMail({
            from: `"PRAGMA.investments" <${process.env.EMAIL_USER}>`,
            to: email,
            subject: `📦 Backup listo — ${date} · PRAGMA.investments`,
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
