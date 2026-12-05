
import {
  Menu,
  Search,
  UserRound,
} from "lucide-react";
import {
  Link,
  useLocation,
  useNavigate,
} from "react-router-dom";
import { useState } from "react";

const pageTitles: Record<string, string> = {
  "/": "Overview",
  "/discover": "Discover Founders",
  "/startups": "Startup Directory",
  "/pipeline": "Outreach Pipeline",
  "/messages": "Messages",
  "/profile": "My Profile",
  "/settings": "Settings",
  "/onboarding": "Get Started",
};

interface HeaderProps {
  onMenuClick: () => void;
}

export default function Header({
  onMenuClick,
}: HeaderProps) {
  const location = useLocation();
  const navigate = useNavigate();
  const [query, setQuery] = useState("");

  const title =
    pageTitles[location.pathname] || "Founder Profile";

  return (
    <header className="sticky top-0 z-30 flex h-18 items-center justify-between border-b border-gray-200 bg-white px-4 sm:px-8">
      <div className="flex items-center gap-4">
        <button
          onClick={onMenuClick}
          aria-label="Open navigation"
          className="rounded-lg p-2 hover:bg-gray-100 lg:hidden"
        >
          <Menu size={22} />
        </button>

        <h2 className="text-lg font-semibold">
          {title}
        </h2>
      </div>

      <div className="flex items-center gap-4">
        <form
          onSubmit={(event) => {
            event.preventDefault();

            if (query.trim()) {
              navigate(
                `/discover?q=${encodeURIComponent(query.trim())}`
              );
            }
          }}
          className="hidden items-center gap-2 rounded-lg border border-gray-200 bg-gray-50 px-3 py-2 md:flex"
        >
          <Search size={17} className="text-gray-400" />

          <input
            type="search"
            aria-label="Search founders"
            placeholder="Search founders..."
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            className="w-44 bg-transparent text-sm outline-none"
          />
        </form>

        <div className="hidden h-8 w-px bg-gray-200 sm:block" />

        <Link
          to="/profile"
          aria-label="My profile"
          className="flex h-9 w-9 items-center justify-center rounded-full bg-indigo-100 text-primary"
        >
          <UserRound size={18} />
        </Link>
      </div>
    </header>
  );
}
