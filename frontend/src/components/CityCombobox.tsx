"use client";

import { useId, useMemo, useRef, useState } from "react";
import { Check, ChevronDown } from "lucide-react";
import { CITY_ALIASES, PAKISTAN_CITIES, PROVINCES, canonicalCity } from "@/data/pakistanCities";

/** Rows visible before the list scrolls. */
const VISIBLE_ROWS = 8;
const ROW_PX = 40;

const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9]/g, "");

type Entry = { name: string; province: string; order: number; key: string; words: string[]; aliases: string[] };

const ENTRIES: Entry[] = PAKISTAN_CITIES.map(([name, code], order) => ({
  name,
  province: PROVINCES[code],
  order, // biggest cities first
  key: norm(name),
  words: name.split(/[\s-]+/).map(norm),
  aliases: (CITY_ALIASES[name] ?? []).map(norm),
}));

/** Name starts with it > a word or nickname starts with it > contains it; ties keep biggest city first. */
function searchCities(query: string): Entry[] {
  const q = norm(query);
  if (!q) return ENTRIES;
  const hits: [number, Entry][] = [];
  for (const e of ENTRIES) {
    const score = e.key.startsWith(q)
      ? 0
      : e.words.some(w => w.startsWith(q)) || e.aliases.some(a => a.startsWith(q))
        ? 1
        : e.key.includes(q) || e.aliases.some(a => a.includes(q))
          ? 2
          : -1;
    if (score >= 0) hits.push([score, e]);
  }
  return hits.sort((a, b) => a[0] - b[0] || a[1].order - b[1].order).map(([, e]) => e);
}

/** Bold the part of the name the member typed. */
function Highlight({ text, query }: { text: string; query: string }) {
  const q = query.trim().toLowerCase();
  const at = q ? text.toLowerCase().indexOf(q) : -1;
  if (at < 0) return <>{text}</>;
  return (
    <>
      {text.slice(0, at)}
      <strong className="font-semibold text-foreground">{text.slice(at, at + q.length)}</strong>
      {text.slice(at + q.length)}
    </>
  );
}

type Props = {
  value: string;
  onChange: (city: string) => void;
  /** Classes for the text box, so it matches the form it sits in. */
  className?: string;
  placeholder?: string;
  required?: boolean;
  id?: string;
  "aria-invalid"?: boolean;
};

/**
 * City picker for Pakistan: type to filter ~250 cities and towns (8 shown at a
 * time, scroll for more), pick one with the mouse or arrow keys + Enter, or
 * just type a place that isn't listed: whatever is typed is the value.
 */
export function CityCombobox({ value, onChange, className = "", placeholder = "Type or pick your city", required, id, ...rest }: Props) {
  const autoId = useId();
  const inputId = id ?? `city-${autoId}`;
  const listId = `${inputId}-list`;
  const optionId = (i: number) => `${inputId}-opt-${i}`;

  const [open, setOpen] = useState(false);
  // null = show every city (just opened); string = filter by what's been typed.
  const [query, setQuery] = useState<string | null>(null);
  const [active, setActive] = useState(-1);
  const listRef = useRef<HTMLUListElement>(null);

  const results = useMemo(() => (query === null ? ENTRIES : searchCities(query)), [query]);

  const scrollTo = (i: number) =>
    requestAnimationFrame(() => document.getElementById(optionId(i))?.scrollIntoView({ block: "nearest" }));

  const openList = () => {
    setQuery(null);
    const current = ENTRIES.findIndex(e => e.name === canonicalCity(value));
    setActive(current);
    setOpen(true);
    if (current >= 0) scrollTo(current);
    else requestAnimationFrame(() => listRef.current?.scrollTo({ top: 0 }));
  };

  const choose = (name: string) => {
    onChange(name);
    setOpen(false);
    setQuery(null);
    setActive(-1);
  };

  // Leaving the box: tidy what was typed ("  karachi " -> "Karachi"); unknown places stay as typed.
  const tidy = () => {
    setOpen(false);
    setQuery(null);
    const trimmed = value.replace(/\s+/g, " ").trim();
    const next = canonicalCity(trimmed) ?? trimmed;
    if (next !== value) onChange(next);
  };

  const onKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      if (!open) {
        openList();
        return;
      }
      if (!results.length) return;
      const next =
        e.key === "ArrowDown"
          ? Math.min(results.length - 1, active + 1)
          : Math.max(0, active - 1);
      setActive(next);
      scrollTo(next);
    } else if (e.key === "Enter" && open) {
      // Pick the highlighted city; otherwise just close the list (don't submit the form yet).
      e.preventDefault();
      if (active >= 0 && results[active]) choose(results[active].name);
      else tidy();
    } else if (e.key === "Escape" && open) {
      e.preventDefault();
      setOpen(false);
    }
  };

  const typed = query ?? "";
  const showNoMatch = open && query !== null && typed.trim() !== "" && results.length === 0;

  return (
    <div className="relative">
      <input
        id={inputId}
        type="text"
        role="combobox"
        aria-expanded={open}
        aria-controls={listId}
        aria-autocomplete="list"
        aria-activedescendant={open && active >= 0 ? optionId(active) : undefined}
        aria-invalid={rest["aria-invalid"]}
        autoComplete="off"
        spellCheck={false}
        required={required}
        placeholder={placeholder}
        value={value}
        onFocus={openList}
        onClick={() => !open && openList()}
        onChange={e => {
          onChange(e.target.value);
          setQuery(e.target.value);
          setActive(-1);
          setOpen(true);
          requestAnimationFrame(() => listRef.current?.scrollTo({ top: 0 }));
        }}
        onBlur={tidy}
        onKeyDown={onKeyDown}
        className={`${className} pr-9`}
      />
      <button
        type="button"
        tabIndex={-1}
        aria-label={open ? "Close city list" : "Show city list"}
        onMouseDown={e => {
          e.preventDefault(); // keep focus in the box
          if (open) setOpen(false);
          else {
            document.getElementById(inputId)?.focus();
            openList();
          }
        }}
        className="absolute right-0 top-0 h-full px-3 flex items-center text-muted-foreground hover:text-foreground"
      >
        <ChevronDown size={16} className={`transition-transform duration-200 ${open ? "rotate-180" : ""}`} />
      </button>

      {open && (results.length > 0 || showNoMatch) && (
        <ul
          ref={listRef}
          id={listId}
          role="listbox"
          className="absolute left-0 right-0 z-50 mt-1 overflow-y-auto overscroll-contain rounded-lg border border-border bg-card py-1 shadow-lg animate-in fade-in-0 zoom-in-95 duration-100"
          style={{ maxHeight: VISIBLE_ROWS * ROW_PX + 8 }}
        >
          {results.map((c, i) => {
            const selected = c.name === value;
            return (
              <li
                key={c.name}
                id={optionId(i)}
                role="option"
                aria-selected={selected}
                onMouseDown={e => {
                  e.preventDefault(); // keep focus so the click lands
                  choose(c.name);
                }}
                onMouseMove={() => active !== i && setActive(i)}
                className={`flex items-center justify-between gap-3 px-3 cursor-pointer text-sm ${
                  i === active ? "bg-muted" : ""
                } ${selected ? "text-primary font-medium" : "text-foreground/90"}`}
                style={{ height: ROW_PX }}
              >
                <span className="flex items-center gap-2 min-w-0 truncate">
                  {selected ? <Check size={14} className="shrink-0" /> : <span className="w-[14px] shrink-0" />}
                  <span className="truncate">
                    <Highlight text={c.name} query={typed} />
                  </span>
                </span>
                <span className="text-xs text-muted-foreground shrink-0">{c.province}</span>
              </li>
            );
          })}
          {showNoMatch && (
            <li className="px-3 py-2 text-sm text-muted-foreground" role="presentation">
              <span className="text-foreground font-medium">&ldquo;{typed.trim()}&rdquo;</span> isn&apos;t in our list. It will be
              saved as you typed it.
            </li>
          )}
        </ul>
      )}
    </div>
  );
}
