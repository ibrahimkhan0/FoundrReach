
import { Construction } from "lucide-react";

interface PagePlaceholderProps {
  title: string;
  description: string;
}

export default function PagePlaceholder({
  title,
  description,
}: PagePlaceholderProps) {
  return (
    <div>
      <h1 className="text-3xl font-bold tracking-tight">
        {title}
      </h1>

      <p className="mt-2 text-sm text-muted">
        {description}
      </p>

      <div className="mt-8 flex min-h-80 flex-col items-center justify-center rounded-xl border border-gray-200 bg-white p-8 text-center">
        <div className="rounded-2xl bg-indigo-50 p-5 text-primary">
          <Construction size={32} />
        </div>

        <h2 className="mt-5 text-lg font-semibold">
          Under development
        </h2>

        <p className="mt-2 text-sm text-muted">
          This feature will be available soon.
        </p>
      </div>
    </div>
  );
}
