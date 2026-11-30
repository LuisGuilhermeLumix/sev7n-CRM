import { LucideIcon, Pencil } from "lucide-react";
import { ReactNode } from "react";

export interface BreakdownItem {
  label: string;
  value: ReactNode;
  color: string;
  /** Rótulo curto usado quando a linha fica em meia largura (metade de um gateway). */
  shortLabel?: string;
  /** Sigla (AC / GP / RC) usada quando a metade fica estreita demais até para o rótulo curto. */
  code?: string;
}

/** Uma metade do card: o total de um gateway e, se houver, o detalhamento dele. */
export interface SplitHalf {
  label: string;
  value: ReactNode;
  breakdown?: BreakdownItem[];
}

interface MetricCardProps {
  label: string;
  value: ReactNode;
  subInfo?: ReactNode;
  icon?: LucideIcon;
  loading?: boolean;
  variant?: "default" | "brand" | "brand2" | "success";
  editable?: boolean;
  onEdit?: () => void;
  breakdown?: BreakdownItem[];
  /** Quando informado, o rodapé vira duas metades (ex.: Payt | Kirvano) no lugar do detalhamento único. */
  split?: SplitHalf[];
}

export function MetricCard({
  label,
  value,
  subInfo,
  icon: Icon,
  loading,
  variant = "default",
  editable,
  onEdit,
  breakdown,
  split,
}: MetricCardProps) {
  const valueClass =
    variant === "brand"
      ? "text-[#80d7f8]"
      : variant === "brand2"
        ? "text-[#e65ff5]"
        : variant === "success"
          ? "text-[#22c55e]"
          : "text-white";

  const borderClass =
    variant === "brand"
      ? "border-[rgba(128,215,248,0.2)] hover:border-[rgba(128,215,248,0.35)]"
      : variant === "brand2"
        ? "border-[rgba(230,95,245,0.2)] hover:border-[rgba(230,95,245,0.35)]"
        : variant === "success"
          ? "border-[rgba(34,197,94,0.2)] hover:border-[rgba(34,197,94,0.35)]"
          : "border-[#1e1e1e] hover:border-[rgba(128,215,248,0.2)]";

  const bgStyle =
    variant === "brand2"
      ? { background: "linear-gradient(135deg, #101010 0%, rgba(230,95,245,0.04) 100%)" }
      : variant === "brand"
        ? { background: "linear-gradient(135deg, #101010 0%, rgba(128,215,248,0.04) 100%)" }
        : variant === "success"
          ? { background: "linear-gradient(135deg, #101010 0%, rgba(34,197,94,0.04) 100%)" }
          : { backgroundColor: "#101010" };

  return (
    <div
      className={`group relative rounded-xl border px-[22px] py-5 transition-all duration-150 hover:-translate-y-px ${borderClass}`}
      style={{ ...bgStyle, boxShadow: "0 1px 3px rgba(0,0,0,0.6)" }}
    >
      <div className="flex items-start justify-between mb-3">
        <span className="text-[11px] font-semibold uppercase tracking-[0.1em] text-[#777]">
          {label}
        </span>
        <div className="flex items-center gap-2">
          {Icon && <Icon size={16} className="text-[#333]" />}
          {editable && (
            <button
              onClick={onEdit}
              className="text-[#444] hover:text-[#80d7f8] transition-colors"
              aria-label="Editar"
            >
              <Pencil size={13} />
            </button>
          )}
        </div>
      </div>

      {loading ? (
        <>
          <div className="h-8 w-32 rounded animate-pulse bg-white/[0.04]" />
          <div className="h-3.5 w-40 rounded animate-pulse bg-white/[0.04] mt-3" />
        </>
      ) : (
        <>
          <div
            className={`text-[1.6rem] md:text-[2.2rem] font-bold leading-[1.1] tracking-[-0.03em] ${valueClass}`}
          >
            {value}
          </div>
          {subInfo && <div className="mt-2 text-xs text-[#555]">{subInfo}</div>}
          {split && split.length > 0 && (
            <div className="mt-4 pt-3 border-t border-[#1a1a1a] grid grid-cols-2 divide-x divide-[#1a1a1a]">
              {split.map((half, i) => (
                <div key={half.label} className={`@container min-w-0 ${i === 0 ? "pr-3" : "pl-3"}`}>
                  <div className="text-[10px] font-semibold uppercase tracking-[0.1em] text-[#666]">
                    {half.label}
                  </div>
                  <div
                    className={`mt-0.5 text-[13px] @min-[120px]:text-[15px] font-semibold leading-tight tabular-nums whitespace-nowrap ${valueClass}`}
                  >
                    {half.value}
                  </div>
                  {half.breakdown && half.breakdown.length > 0 && (
                    <div className="mt-2 space-y-1">
                      {half.breakdown.map((item, j) => (
                        <div
                          key={j}
                          title={item.label}
                          className="flex items-center justify-between gap-1.5 text-[11px]"
                        >
                          <span className="flex items-center gap-1.5 text-[#888] min-w-0">
                            <span
                              className="inline-block h-1.5 w-1.5 rounded-full flex-shrink-0"
                              style={{ background: item.color }}
                            />
                            {/* 3 tamanhos conforme a largura da metade: sigla, rótulo curto, rótulo completo */}
                            <span className={`@min-[120px]:hidden ${item.code ? "flex-shrink-0" : "truncate"}`}>
                              {item.code ?? item.shortLabel ?? item.label}
                            </span>
                            <span className="truncate hidden @min-[120px]:inline @min-[150px]:hidden">
                              {item.shortLabel ?? item.label}
                            </span>
                            <span className="truncate hidden @min-[150px]:inline">{item.label}</span>
                          </span>
                          <span className="text-[#ccc] font-medium tabular-nums flex-shrink-0">
                            {item.value}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
          {!(split && split.length > 0) && breakdown && breakdown.length > 0 && (
            <div className="mt-4 pt-3 border-t border-[#1a1a1a] space-y-1.5">
              {breakdown.map((item, i) => (
                <div key={i} className="flex items-center justify-between text-[11px]">
                  <span className="flex items-center gap-1.5 text-[#888] truncate">
                    <span
                      className="inline-block h-1.5 w-1.5 rounded-full flex-shrink-0"
                      style={{ background: item.color }}
                    />
                    <span className="truncate">{item.label}</span>
                  </span>
                  <span className="text-[#ccc] font-medium tabular-nums flex-shrink-0 ml-2">
                    {item.value}
                  </span>
                </div>
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
}
