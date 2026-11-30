import { useEffect, useState } from 'react'
import { supabase, fetchAllPaged } from '@/lib/supabase'
import { useFilters } from './useFilters'
import { startOfDayUTC, endOfDayUTC, utcToLocalDateStr, getDaysInRange } from '@/lib/dates'
import { getLeadOrigin } from '@/lib/events'
import { parseNum } from '@/lib/metrics'
import { CRM_TABLE } from '@/lib/tables'

export interface ChartPoint {
  date: string
  AC_qtd: number
  AC_val: number
  GP_qtd: number
  GP_val: number
  RC_qtd: number
  RC_val: number
}

function emptyPoint(date: string): ChartPoint {
  return { date, AC_qtd: 0, AC_val: 0, GP_qtd: 0, GP_val: 0, RC_qtd: 0, RC_val: 0 }
}

export function useChartData() {
  const { dateFrom, dateTo, kit, platform } = useFilters()
  const [data, setData] = useState<ChartPoint[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function load() {
      setLoading(true)
      try {
        const rows = await fetchAllPaged<{ created_at: string; utm_source: string | null; '($)': any }>(
          (fromIdx, toIdx) => {
            let q = supabase
              .from(CRM_TABLE)
              .select('created_at, utm_source, "($)"')
              .gte('created_at', startOfDayUTC(dateFrom))
              .lte('created_at', endOfDayUTC(dateTo))
              .eq('Event', 'order_paid')
              .like('utm_source', '%WPP%')
              .eq('upsell', false)
              .order('created_at', { ascending: true })

            if (kit !== 'Todos') q = q.eq('kit', kit)
            if (platform !== 'Todas') q = q.eq('plataforma', platform)

            return q.range(fromIdx, toIdx)
          },
        )

        const map: Record<string, ChartPoint> = {}
        for (const day of getDaysInRange(dateFrom, dateTo)) {
          map[day] = emptyPoint(day)
        }
        for (const r of rows) {
          const day = utcToLocalDateStr(r.created_at)
          if (!map[day]) map[day] = emptyPoint(day)
          const origin = getLeadOrigin(r.utm_source)
          if (origin === 'AC' || origin === 'GP' || origin === 'RC') {
            const v = parseNum(r['($)'])
            map[day][`${origin}_qtd` as const]++
            map[day][`${origin}_val` as const] += v
          }
        }

        const points: ChartPoint[] = Object.values(map).sort((a, b) =>
          a.date.localeCompare(b.date),
        )

        setData(points)
      } catch {
        setData([])
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [dateFrom, dateTo, kit, platform])

  return { data, loading }
}
