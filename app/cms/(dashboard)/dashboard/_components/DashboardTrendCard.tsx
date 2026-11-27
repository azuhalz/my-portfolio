interface DailyMetric {
  date: string;
  count: number;
}

interface DashboardTrend {
  current_period: number;
  previous_period: number;
  change_percent: number | null;
  daily: DailyMetric[];
}

interface DashboardTrendCardProps {
  label: string;
  total: number;
  trend: DashboardTrend;
}

export function DashboardTrendCard({
  label,
  total,
  trend,
}: DashboardTrendCardProps) {
  const maxCount = Math.max(...trend.daily.map((item) => item.count), 1);

  const points = trend.daily
    .map((item, index) => {
      const x = (index / Math.max(trend.daily.length - 1, 1)) * 320;
      const y = 70 - (item.count / maxCount) * 55;

      return `${x},${y}`;
    })
    .join(" ");

  const change = trend.change_percent;
  const hasPreviousData = change !== null;

  return (
    <article className="rounded-xl border border-border bg-card/65 p-5">
      <p className="text-sm text-text-secondary">{label}</p>

      <p className="mt-1 text-2xl font-medium tracking-tight text-text-primary">
        {total.toLocaleString("en-US")}
      </p>

      <div className="mt-2 flex items-center gap-2 text-xs">
        {hasPreviousData ? (
          <>
            <span className={change >= 0 ? "text-emerald-400" : "text-red-400"}>
              {change > 0 ? "+" : ""}
              {change.toFixed(1)}%
            </span>
            <span className="text-text-secondary">vs previous 30 days</span>
          </>
        ) : (
          <span className="text-text-secondary">
            No previous data to compare
          </span>
        )}
      </div>

      <div className="mt-5">
        <svg
          viewBox="0 0 320 80"
          className="h-20 w-full overflow-visible"
          preserveAspectRatio="none"
          role="img"
          aria-label={`${label} daily trend for the last 30 days`}
        >
          <line
            x1="0"
            y1="72"
            x2="320"
            y2="72"
            stroke="currentColor"
            opacity="0.15"
          />

          {trend.daily.length > 1 && (
            <polyline
              points={points}
              fill="none"
              stroke="currentColor"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="text-primary"
              vectorEffect="non-scaling-stroke"
            />
          )}
        </svg>
      </div>

      <p className="mt-1 text-xs text-text-secondary">
        Daily activity · Last 30 days
      </p>
    </article>
  );
}
