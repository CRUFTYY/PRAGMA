import { createCipheriv, createDecipheriv, randomBytes } from 'crypto'

const ALGORITHM = 'aes-256-gcm'
const IV_LENGTH = 16
const KEY = process.env.ENCRYPTION_KEY || '' // Must be 32 chars

export function encrypt(text: string): string {
    if (!KEY || KEY.length !== 32) {
        throw new Error('Invalid ENCRYPTION_KEY. Must be 32 characters.')
    }

    const iv = randomBytes(IV_LENGTH)
    const cipher = createCipheriv(ALGORITHM, Buffer.from(KEY), iv)

    let encrypted = cipher.update(text, 'utf8', 'hex')
    encrypted += cipher.final('hex')

    const authTag = cipher.getAuthTag().toString('hex')

    // Format: iv:authTag:encrypted
    return `${iv.toString('hex')}:${authTag}:${encrypted}`
}

export function decrypt(text: string): string {
    if (!KEY || KEY.length !== 32) {
        throw new Error('Invalid ENCRYPTION_KEY. Must be 32 characters.')
    }

    const [ivHex, authTagHex, encryptedHex] = text.split(':')

    if (!ivHex || !authTagHex || !encryptedHex) {
        throw new Error('Invalid encrypted text format')
    }

    const decipher = createDecipheriv(
        ALGORITHM,
        Buffer.from(KEY),
        Buffer.from(ivHex, 'hex')
    )

    decipher.setAuthTag(Buffer.from(authTagHex, 'hex'))

    let decrypted = decipher.update(encryptedHex, 'hex', 'utf8')
    decrypted += decipher.final('utf8')

    return decrypted
}
