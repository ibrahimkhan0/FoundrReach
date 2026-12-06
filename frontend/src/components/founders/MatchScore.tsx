
interface MatchScoreProps {
  score: number;
  alignment?: number | null;
  coverage?: number;
}

export default function MatchScore({
  score,
  alignment,
  coverage,
}: MatchScoreProps) {

  const color =
    score >= 70
      ? "bg-emerald-50 text-emerald-700"
      : score >= 40
      ? "bg-indigo-50 text-indigo-700"
      : "bg-gray-100 text-gray-600";

  const label =
    score >= 70
      ? "Strong match"
      : score >= 40
      ? "Relevant match"
      : score > 0
      ? "Some alignment"
      : "No confirmed match";

  return (
    <div className="space-y-2">

      <div
        className={`rounded-lg px-3 py-2 text-center ${color}`}
        title="Confirmed relevance points, not hiring probability"
      >
        <p className="text-xl font-bold">
          {score}
          <span className="text-xs font-normal">
            /100
          </span>
        </p>

        <p className="text-[10px] font-medium">
          {label}
        </p>
      </div>

      {alignment != null && (
        <p
          className="text-center text-[10px] text-gray-500"
          title="Alignment based only on available criteria"
        >
          {alignment}% known alignment
        </p>
      )}

      {coverage !== undefined && (
        <div
          className="space-y-1"
          title="Weighted coverage of evaluable matching criteria"
        >
          <p className="text-center text-[10px] text-gray-500">
            {coverage}% data coverage
          </p>

          <div className="h-1.5 overflow-hidden rounded-full bg-gray-200">
            <div
              className="h-full rounded-full bg-indigo-400"
              style={{ width: `${coverage}%` }}
            />
          </div>
        </div>
      )}

    </div>
  );
}
