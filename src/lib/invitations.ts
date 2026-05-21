import prisma from '@/lib/prisma'

export interface InvitationCodeData {
  code: string
  discountPct: number
  validityMonths: number
  isActive: boolean
  expiresAt?: Date
  maxUses?: number
  description?: string
}

export async function validateInvitationCode(code: string): Promise<{
  valid: boolean
  discountPct: number
  validityMonths: number
  description?: string
  error?: string
}> {
  if (!code || code.length === 0) {
    return { valid: false, discountPct: 0, validityMonths: 0, error: 'Código vacío' }
  }

  try {
    const invitationCode = await prisma.invitation_codes.findUnique({
      where: { code: code.toUpperCase() }
    })

    if (!invitationCode) {
      return { valid: false, discountPct: 0, validityMonths: 0, error: 'Código no válido' }
    }

    if (!invitationCode.is_active) {
      return { valid: false, discountPct: 0, validityMonths: 0, error: 'Código desactivado' }
    }

    if (invitationCode.expires_at && invitationCode.expires_at < new Date()) {
      return { valid: false, discountPct: 0, validityMonths: 0, error: 'Código expirado' }
    }

    if (invitationCode.max_uses && invitationCode.used_count >= invitationCode.max_uses) {
      return { valid: false, discountPct: 0, validityMonths: 0, error: 'Código alcanzó máximo de usos' }
    }

    return {
      valid: true,
      discountPct: Number(invitationCode.discount_pct),
      validityMonths: invitationCode.validity_months,
      description: invitationCode.description || undefined
    }
  } catch (error) {
    console.error('Error validating invitation code:', error)
    return { valid: false, discountPct: 0, validityMonths: 0, error: 'Error validando código' }
  }
}

export async function applyInvitationCodeToUser(userId: string, code: string, priceMonthlyUsd: number) {
  if (!code) return null

  try {
    const invitationCode = await prisma.invitation_codes.findUnique({
      where: { code: code.toUpperCase() }
    })

    if (!invitationCode || !invitationCode.is_active) {
      return null
    }

    const expiresAt = new Date()
    expiresAt.setMonth(expiresAt.getMonth() + invitationCode.validity_months)

    const userInvitation = await prisma.user_invitations.create({
      data: {
        user_id: userId,
        invitation_code_id: invitationCode.id,
        applied_monthly_price: priceMonthlyUsd,
        discount_applied_pct: invitationCode.discount_pct,
        validity_months: invitationCode.validity_months,
        expires_at: expiresAt
      }
    })

    // Incrementar contador de usos
    await prisma.invitation_codes.update({
      where: { id: invitationCode.id },
      data: { used_count: { increment: 1 } }
    })

    return userInvitation
  } catch (error) {
    console.error('Error applying invitation code:', error)
    return null
  }
}

export async function getUserInvitationDiscount(userId: string): Promise<{
  discountPct: number
  validityMonths: number
  expiresAt: Date | null
  isExpired: boolean
} | null> {
  try {
    const userInvitation = await prisma.user_invitations.findUnique({
      where: { user_id: userId }
    })

    if (!userInvitation) {
      return null
    }

    const isExpired = new Date() > userInvitation.expires_at

    return {
      discountPct: Number(userInvitation.discount_applied_pct),
      validityMonths: userInvitation.validity_months,
      expiresAt: userInvitation.expires_at,
      isExpired
    }
  } catch (error) {
    console.error('Error getting user invitation discount:', error)
    return null
  }
}
