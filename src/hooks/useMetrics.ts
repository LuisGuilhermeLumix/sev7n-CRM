import { useEffect, useState } from 'react'
import { supabase, fetchAllPaged } from '@/lib/supabase'
import { useFilters } from './useFilters'
import { startOfDayUTC, endOfDayUTC } from '@/lib/dates'
import {
  CRMRow,
  DashboardMetrics,
  MetricsByPlatform,
  computeDashboardMetrics,
  computeMetricsByPlatform,
} from '@/lib/metrics'
import { CRM_TABLE } from '@/lib/tables'

export type { DashboardMetrics, MetricsByPlatform }

const zero: DashboardMetrics = computeDashboardMetrics([])
const zeroByPlatform: MetricsByPlatform = computeMetricsByPlatform([])

export function useMetrics() {
  const { dateFrom, dateTo, kit, platform } = useFilters()
  const [metrics, setMetrics] = useState<DashboardMetrics>(zero)
  const [byPlatform, setByPlatform] = useState<MetricsByPlatform>(zeroByPlatform)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    let cancelled = false

    async function load() {
      setLoading(true)
      setError(null)
      try {
        const from = startOfDayUTC(dateFrom)
        const to = endOfDayUTC(dateTo)

        const rows = await fetchAllPaged<CRMRow>((fromIdx, toIdx) => {
          let q = supabase
            .from(CRM_TABLE)
            .select('"Event", utm_source, status, "($)", upsell, plataforma')
            .gte('created_at', from)
            .lte('created_at', to)
            .order('created_at', { ascending: true })
          if (kit !== 'Todos') q = q.eq('kit', kit)
          if (platform !== 'Todas') q = q.eq('plataforma', platform)
          return q.range(fromIdx, toIdx)
        })

        if (cancelled) return

        // Total do período (as duas plataformas somadas) e o mesmo cálculo por gateway
        setMetrics(computeDashboardMetrics(rows))
        setByPlatform(computeMetricsByPlatform(rows))
      } catch (e: any) {
        if (!cancelled) setError(e.message ?? 'Erro ao buscar dados')
      } finally {
        if (!cancelled) setLoading(false)
      }
    }

    load()
    return () => {
      cancelled = true
    }
  }, [dateFrom, dateTo, kit, platform])

  return { metrics, byPlatform, loading, error }
}
