
interface MatchScoreProps {
  score: number;
}

export default function MatchScore({
  score,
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
    <div
      className={`rounded-lg px-3 py-2 text-center ${color}`}
      title="Evidence-based relevance score, not a hiring probability"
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
  );
}
