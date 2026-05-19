import { z } from 'zod'

export const serialSchema = z
  .string()
  .trim()
  .min(3, 'Serial is too short')
  .max(40, 'Serial is too long')
  .regex(/^[A-Za-z0-9\-_]+$/, 'Serial may only contain letters, numbers, dashes, or underscores')

export const cardNameSchema = z
  .string()
  .trim()
  .min(2, 'Card name is required')
  .max(120, 'Card name is too long')

export const gradeSchema = z
  .number({ invalid_type_error: 'Grade must be a number' })
  .min(1, 'Grade must be at least 1')
  .max(10, 'Grade cannot exceed 10')

export const yearSchema = z
  .number({ invalid_type_error: 'Year must be a number' })
  .int()
  .min(1900, 'Year looks too old')
  .max(new Date().getFullYear() + 1, 'Year is in the future')

export const walletSchema = z
  .string()
  .regex(/^0x[a-fA-F0-9]{40}$/, 'Not a valid Ethereum address')

export const applicationSchema = z.object({
  serial: serialSchema,
  cardName: cardNameSchema,
  grade: gradeSchema,
  year: yearSchema,
  gradingCompany: z.string().trim().max(40).optional().or(z.literal('')),
  notes: z.string().trim().max(500).optional().or(z.literal('')),
  ownerAddress: walletSchema,
})

export function validateApplication(input) {
  const res = applicationSchema.safeParse(input)
  if (res.success) return { ok: true, data: res.data }
  const errors = {}
  for (const issue of res.error.issues) {
    const path = issue.path[0]
    if (path && !errors[path]) errors[path] = issue.message
  }
  return { ok: false, errors }
}
