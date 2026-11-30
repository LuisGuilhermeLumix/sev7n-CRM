import { createFileRoute } from "@tanstack/react-router";
import {
  TrendingUp,
  Target,
  Receipt,
  Wallet,
  BadgeDollarSign,
  Users,
  MessageCircle,
  DollarSign,
  Banknote,
} from "lucide-react";
import { AppLayout } from "@/components/AppLayout";
import { MetricCard, BreakdownItem, SplitHalf } from "@/components/MetricCard";
import { RecoveryChart } from "@/components/RecoveryChart";
import { LeadsTable } from "@/components/LeadsTable";
import { useMetrics, DashboardMetrics } from "@/hooks/useMetrics";
import { useFilters } from "@/hooks/useFilters";
import { formatCurrency, formatNumber, formatPercent } from "@/lib/format";
import { EVENT_COLORS, EVENT_LABELS, ORIGIN_COLORS, ORIGIN_LABELS } from "@/lib/events";
import { PLATFORMS, PLATFORM_LABELS } from "@/lib/platforms";

export const Route = createFileRoute("/dashboard")({
  head: () => ({
    meta: [
      { title: "Dashboard — Lumix - Sev7n CRM" },
      { name: "description", content: "Métricas de recuperação de vendas em tempo real." },
    ],
  }),
  component: DashboardPage,
});

// Rótulos curtos para quando o detalhamento fica em meia largura (metade de um gateway)
const SHORT = { AC: "Carrinho", GP: "Pix", RC: "Cartão" } as const;

const eventBreakdown = (
  values: { abandoned_cart: number; generated_pix: number; refused_card: number },
  fmt: (v: number) => string,
): BreakdownItem[] => [
  { label: EVENT_LABELS.abandoned_cart, shortLabel: SHORT.AC, code: "AC", color: EVENT_COLORS.abandoned_cart, value: fmt(values.abandoned_cart) },
  { label: EVENT_LABELS.generated_pix,  shortLabel: SHORT.GP, code: "GP", color: EVENT_COLORS.generated_pix,  value: fmt(values.generated_pix) },
  { label: EVENT_LABELS.refused_card,   shortLabel: SHORT.RC, code: "RC", color: EVENT_COLORS.refused_card,   value: fmt(values.refused_card) },
];

const originBreakdown = (
  values: { AC: number; GP: number; RC: number },
  fmt: (v: number) => string,
): BreakdownItem[] => [
  { label: ORIGIN_LABELS.AC, shortLabel: SHORT.AC, code: "AC", color: ORIGIN_COLORS.AC, value: fmt(values.AC) },
  { label: ORIGIN_LABELS.GP, shortLabel: SHORT.GP, code: "GP", color: ORIGIN_COLORS.GP, value: fmt(values.GP) },
  { label: ORIGIN_LABELS.RC, shortLabel: SHORT.RC, code: "RC", color: ORIGIN_COLORS.RC, value: fmt(values.RC) },
];

const pct1 = (v: number) => formatPercent(v, 1);
const pct0 = (v: number) => formatPercent(v, 0);
const moneyAndPct = (money: number, pct: number) => `${formatCurrency(money)} (${pct0(pct)})`;

function DashboardPage() {
  const { metrics: m, byPlatform, loading } = useMetrics();
  const { platform } = useFilters();

  // Com "Plataforma: Todas", cada card mostra o total em cima e uma metade por gateway embaixo.
  // Com um gateway escolhido no filtro, os números já vêm só dele e o card volta ao detalhamento único.
  const dividir = platform === "Todas";
  const split = (
    value: (x: DashboardMetrics) => string,
    breakdown?: (x: DashboardMetrics) => BreakdownItem[],
  ): SplitHalf[] | undefined =>
    dividir
      ? PLATFORMS.map((p) => ({
          label: PLATFORM_LABELS[p],
          value: value(byPlatform[p]),
          breakdown: breakdown?.(byPlatform[p]),
        }))
      : undefined;

  const fatFrontBreakdown: BreakdownItem[] = [
    { label: ORIGIN_LABELS.AC, color: ORIGIN_COLORS.AC, value: moneyAndPct(m.valorRecuperado.breakdown.AC, m.faturamentoFrontBreakdownPct.AC) },
    { label: ORIGIN_LABELS.GP, color: ORIGIN_COLORS.GP, value: moneyAndPct(m.valorRecuperado.breakdown.GP, m.faturamentoFrontBreakdownPct.GP) },
    { label: ORIGIN_LABELS.RC, color: ORIGIN_COLORS.RC, value: moneyAndPct(m.valorRecuperado.breakdown.RC, m.faturamentoFrontBreakdownPct.RC) },
  ];

  return (
    <AppLayout title="Dashboard">
      <div className="space-y-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 auto-rows-fr">
          <MetricCard
            label="Leads"
            icon={Users}
            loading={loading}
            value={formatNumber(m.leadsTotal)}
            breakdown={eventBreakdown(m.leadsBreakdown, formatNumber)}
            split={split(
              (x) => formatNumber(x.leadsTotal),
              (x) => eventBreakdown(x.leadsBreakdown, formatNumber),
            )}
          />
          <MetricCard
            label="Taxa de Resposta"
            icon={MessageCircle}
            variant="brand"
            loading={loading}
            value={pct1(m.taxaResposta.total)}
            breakdown={eventBreakdown(m.taxaResposta.breakdown, pct1)}
            split={split(
              (x) => pct1(x.taxaResposta.total),
              (x) => eventBreakdown(x.taxaResposta.breakdown, pct1),
            )}
          />
          <MetricCard
            label="Vendas Recuperadas"
            icon={TrendingUp}
            variant="success"
            loading={loading}
            value={formatNumber(m.vendasWpp.total)}
            breakdown={originBreakdown(m.vendasWpp.breakdown, formatNumber)}
            split={split(
              (x) => formatNumber(x.vendasWpp.total),
              (x) => originBreakdown(x.vendasWpp.breakdown, formatNumber),
            )}
          />
          <MetricCard
            label="Taxa de Conversão"
            icon={Target}
            variant="brand"
            loading={loading}
            value={pct1(m.taxaConversao.total)}
            breakdown={eventBreakdown(m.taxaConversao.breakdown, pct1)}
            split={split(
              (x) => pct1(x.taxaConversao.total),
              (x) => eventBreakdown(x.taxaConversao.breakdown, pct1),
            )}
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-5 gap-4 auto-rows-fr">
          <MetricCard
            label="Ticket Médio"
            icon={Receipt}
            loading={loading}
            value={formatCurrency(m.ticketMedio.total)}
            breakdown={originBreakdown(m.ticketMedio.breakdown, formatCurrency)}
            split={split(
              (x) => formatCurrency(x.ticketMedio.total),
              (x) => originBreakdown(x.ticketMedio.breakdown, formatCurrency),
            )}
          />
          <MetricCard
            label="Valor Recuperado"
            icon={BadgeDollarSign}
            variant="success"
            loading={loading}
            value={formatCurrency(m.valorRecuperado.total)}
            breakdown={originBreakdown(m.valorRecuperado.breakdown, formatCurrency)}
            split={split(
              (x) => formatCurrency(x.valorRecuperado.total),
              (x) => originBreakdown(x.valorRecuperado.breakdown, formatCurrency),
            )}
          />
          <MetricCard
            label="Faturamento Total (Front)"
            icon={Banknote}
            variant="brand"
            loading={loading}
            value={formatCurrency(m.faturamentoFront)}
            subInfo="order_paid sem WPP + upsells"
            split={split((x) => formatCurrency(x.faturamentoFront))}
          />
          <MetricCard
            label="Comissão Lumix"
            icon={DollarSign}
            variant="brand2"
            loading={loading}
            value={formatCurrency(m.comissaoLumix)}
            subInfo="20% sobre o valor recuperado WPP"
            split={split((x) => formatCurrency(x.comissaoLumix))}
          />
          <MetricCard
            label="Faturamento Sob o Front"
            icon={Wallet}
            variant="brand2"
            loading={loading}
            value={pct1(m.faturamentoFrontPct)}
            subInfo="WPP recuperado vs. total order_paid"
            breakdown={fatFrontBreakdown}
            split={split(
              (x) => pct1(x.faturamentoFrontPct),
              (x) => originBreakdown(x.faturamentoFrontBreakdownPct, pct0),
            )}
          />
        </div>

        <RecoveryChart />
        <LeadsTable />
      </div>
    </AppLayout>
  );
}
