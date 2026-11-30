// Gateway de origem de cada linha do CRM (coluna `plataforma`).
// O padrão da coluna é 'payt'; a Kirvano grava 'kirvano'.
export const PLATFORMS = ['payt', 'kirvano'] as const
export type Platform = (typeof PLATFORMS)[number]

export type PlatformFilter = 'Todas' | Platform

export const PLATFORM_LABELS: Record<Platform, string> = {
  payt: 'Payt',
  kirvano: 'Kirvano',
}

export const PLATFORM_COLORS: Record<Platform, { bg: string; text: string }> = {
  payt: { bg: '#1a3d4a', text: '#22d3ee' },
  kirvano: { bg: '#3d2e0a', text: '#fbbf24' },
}

// Qualquer valor que não seja 'kirvano' (inclusive vazio) conta como Payt,
// que é o padrão da coluna no banco.
export function toPlatform(value: string | null | undefined): Platform {
  return value === 'kirvano' ? 'kirvano' : 'payt'
}
