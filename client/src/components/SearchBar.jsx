import { useEffect, useState } from "react";

export default function SearchBar({ onSearch }) {
  const [query, setQuery] = useState("");

  useEffect(() => {
    const timer = setTimeout(() => onSearch(query), 400);
    return () => clearTimeout(timer);
  }, [query]);

  return (
    <input
      className="w-full rounded border px-3 py-2"
      placeholder="Search reports..."
      value={query}
      onChange={(e) => setQuery(e.target.value)}
    />
  );
}