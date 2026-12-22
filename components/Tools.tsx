"use client";
import {
  useCallback,
  useContext,
  createContext,
  useState,
  useEffect,
  useRef,
  type ReactNode,
} from "react";
import {
  Search,
  X,
  ArrowUpRight,
  MapPin,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import type { Site, Result } from "@/lib/site";

type Tool = "search" | "missions" | "gallery";
type Model = Site["tools"];
type OpenTool = (tool: Tool, query?: string) => void;
const Controls = createContext<OpenTool>(() => {});
export const useTool = () => useContext(Controls);

export function HomeSearch({
  placeholder,
  label,
}: {
  placeholder: string;
  label: string;
}) {
  const open = useTool();
  const input = useRef<HTMLInputElement>(null);
  return (
    <form
      role="search"
      className="hero-search"
      onSubmit={(event) => {
        event.preventDefault();
        open("search", input.current?.value);
      }}
    >
      <input
        ref={input}
        type="search"
        dir="auto"
        autoComplete="off"
        enterKeyHint="search"
        placeholder={placeholder}
        aria-label={placeholder}
      />
      <button type="submit" aria-label={label} aria-haspopup="dialog">
        <Search className="icon" aria-hidden />
        <span>{label}</span>
      </button>
    </form>
  );
}

export function Trigger({
  kind,
  children,
  ...props
}: {
  kind: Tool;
  children: ReactNode;
  href: string;
  title?: string;
  className?: string;
}) {
  const open = useTool();
  return (
    <a
      {...props}
      aria-haspopup="dialog"
      onClick={(e) => {
        if (e.ctrlKey || e.altKey || e.shiftKey || e.metaKey) return;
        e.preventDefault();
        open(kind);
      }}
    >
      {children}
    </a>
  );
}
export function Tools({
  model,
  children,
}: {
  model: Model;
  children: ReactNode;
}) {
  const [active, setActive] = useState<{ tool: Tool; query: string } | null>(
    null,
  );
  const tool = active?.tool;
  const dialog = useRef<HTMLDialogElement>(null);
  const opener = useRef<HTMLElement | null>(null);
  const open = useCallback<OpenTool>((tool, query = "") => {
    // Record focus before the navigation collapses, even if another tool
    // is opened from inside the first dialog.
    if (!dialog.current?.open) {
      const target = document.activeElement;
      opener.current = target instanceof HTMLElement ? target : null;
    }
    setActive({ tool, query });
  }, []);
  useEffect(() => {
    const d = dialog.current;
    if (!tool || !d) return;
    if (!d.open) d.showModal();
    d.querySelector("input")?.focus({ preventScroll: true });
  }, [tool]);
  const { labels: t } = model;
  const title =
    tool === "missions"
      ? t.directory
      : tool === "gallery"
        ? t.palace
        : t.search;
  const close = () => dialog.current?.close();
  function restore() {
    setActive(null);
    const source = opener.current;
    opener.current = null;
    const collapsed = source?.closest("details:not([open])");
    const target = [
      collapsed?.querySelector("summary") ?? source,
      document.querySelector<HTMLButtonElement>("#hamburger"),
      document.querySelector<HTMLInputElement>(".hero-search input"),
    ].find((el) => el !== document.body && el?.getClientRects().length);
    target?.focus({ preventScroll: true });
  }
  return (
    <Controls.Provider value={open}>
      {children}
      {tool && (
        <dialog
          aria-label={title}
          ref={dialog}
          className={tool === "gallery" ? "gallery" : "finder"}
          id={tool}
          onClose={restore}
          onClick={(e) => {
            if (e.target !== e.currentTarget) return;
            const b = e.currentTarget.getBoundingClientRect();
            if (
              e.clientX < b.left ||
              e.clientX > b.right ||
              e.clientY < b.top ||
              e.clientY > b.bottom
            )
              close();
          }}
        >
          {tool === "gallery" ? (
            <Gallery model={model} close={close} />
          ) : (
            <Finder
              key={tool}
              model={model}
              title={title}
              mode={tool}
              initialQuery={active.query}
              close={close}
            />
          )}
        </dialog>
      )}
    </Controls.Provider>
  );
}
const normalize = (s: string) =>
  s
    .toLowerCase()
    .normalize("NFD")
    .replace(/\p{M}|\u200c|ـ/gu, "")
    .replace(/[يى]/g, "ی")
    .replace(/ك/g, "ک")
    .trim();

const terms = (query: string) =>
  normalize(query)
    .split(/[^\p{L}\p{N}]+/u)
    .filter(Boolean);
const missionTerms = new Set(
  terms(
    "embassy embassies consulate consulates mission missions سفارت سفارت‌ها سفارتونه قونسلگری قونسلګرۍ نمایندگی استازولي سفارة السفارة قنصلية القنصلية",
  ),
);
const missionModifiers = new Set(
  terms(
    "afghan afghanistan afghanistan’s in of the find a در افغانستان د په کې في أفغانستان الأفغانية",
  ),
);

function searchResults(model: Model, query: string, missions: boolean) {
  const words = terms(query);
  // "Afghan embassy in Pakistan" should find Pakistan even when the
  // official directory only provides a country name.
  const asksForMission = words.some((word) => missionTerms.has(word));
  const location = asksForMission
    ? words.filter(
        (word) => !missionTerms.has(word) && !missionModifiers.has(word),
      )
    : words;
  const matches = (entry: Result, required: string[]) => {
    const haystack = normalize([entry.text, entry.keywords].join(" "));
    return required.every((word) => haystack.includes(word));
  };
  const countries = model.countries.filter((entry) => matches(entry, location));
  if (missions) return { rows: countries, shortcut: false };
  const shortcut =
    (asksForMission && !location.length) ||
    matches(
      {
        url: model.missions,
        text: model.labels.directory,
        keywords: model.labels.find + " embassy missions consulates",
      },
      words,
    );
  const pages = model.pages.filter((entry) => matches(entry, words));
  return { rows: [...pages, ...countries], shortcut };
}

function Finder({
  mode,
  title,
  model,
  initialQuery,
  close,
}: {
  mode: "search" | "missions";
  title: string;
  model: Model;
  initialQuery: string;
  close: () => void;
}) {
  const [query, setQuery] = useState(initialQuery);
  const input = useRef<HTMLInputElement>(null);
  const list = useRef<HTMLDivElement>(null);
  const missions = mode === "missions";
  const { labels: t, extra, lang } = model;
  const placeholder = missions ? t.country : t.placeholder;
  const { rows, shortcut } = searchResults(model, query, missions);
  const count = rows.length + Number(shortcut);
  const update = (value: string) => {
    setQuery(value);
    if (list.current) list.current.scrollTop = 0;
  };
  return (
    <>
      <div className="dialog-top">
        <h2>{title}</h2>
        <button type="button" onClick={close} aria-label={t.close}>
          <X className="icon" aria-hidden />
        </button>
      </div>
      <div className="field">
        <Search className="icon" aria-hidden />
        <input
          ref={input}
          type="search"
          autoComplete="off"
          dir="auto"
          value={query}
          onChange={(e) => update(e.target.value)}
          placeholder={placeholder}
          aria-label={placeholder}
          aria-controls="found"
        />
        {query && (
          <button
            className="grid size-11 shrink-0 place-items-center"
            aria-label={extra.clear}
            onClick={() => {
              update("");
              input.current?.focus();
            }}
          >
            <X size={17} aria-hidden />
          </button>
        )}
      </div>
      <p
        role="status"
        aria-live="polite"
        aria-atomic="true"
        className="result-count text-sm font-medium tabular-nums"
      >
        {count ? extra.count + " · " + count.toLocaleString(lang) : t.empty}
      </p>
      <div className="results" ref={list} id="found">
        {shortcut && (
          <Trigger kind="missions" href={model.missions}>
            {t.directory}
            <MapPin className="icon" aria-hidden />
          </Trigger>
        )}
        {rows.map((a) => (
          <a key={a.url} href={a.url}>
            {a.text}
            <ArrowUpRight className="icon flip" aria-hidden />
          </a>
        ))}
      </div>
      {missions && (
        <a className="directory" href={model.missions}>
          {t.open}
          <ArrowUpRight className="icon flip" aria-hidden />
        </a>
      )}
    </>
  );
}
function Gallery({ model, close }: { model: Model; close: () => void }) {
  const [photo, setPhoto] = useState(0);
  const [error, setError] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const { labels: t, extra } = model;
  const count = extra.images.length;
  const move = (step: number) => {
    setError(false);
    setPhoto((n) => (n + step + count) % count);
  };
  return (
    <div
      onKeyDown={(e) => {
        if (e.key === "ArrowRight") move(1);
        if (e.key === "ArrowLeft") move(-1);
      }}
    >
      <button className="gclose" onClick={close} aria-label={t.close}>
        <X className="icon" aria-hidden />
      </button>
      {error ? (
        <div
          className="flex aspect-video flex-col items-center justify-center gap-4"
          role="alert"
        >
          {extra.error}
          <button
            className="p-3 underline underline-offset-4"
            onClick={() => {
              setError(false);
              setAttempt((n) => n + 1);
            }}
          >
            {extra.retry}
          </button>
        </div>
      ) : (
        <img
          id="big"
          key={photo + "-" + attempt}
          src={
            photo ? "/media/storai-" + photo + ".webp" : "/media/storai.webp"
          }
          alt={extra.images[photo]}
          width={1440}
          height={906}
          onError={() => setError(true)}
        />
      )}
      <div className="gallery-bar">
        <a href="https://mfa.gov.af/en/page/32680/">
          {t.palace}
          <ArrowUpRight className="icon flip" aria-hidden />
        </a>
        <div dir="ltr">
          <button onClick={() => move(-1)} aria-label={t.prev}>
            <ChevronLeft className="icon" aria-hidden />
          </button>
          <span aria-live="polite" className="tabular-nums">
            {photo + 1} / {count}
            <span className="sr-only">{extra.images[photo]}</span>
          </span>
          <button onClick={() => move(1)} aria-label={t.next}>
            <ChevronRight className="icon" aria-hidden />
          </button>
        </div>
      </div>
    </div>
  );
}
