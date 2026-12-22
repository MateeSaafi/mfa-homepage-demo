"use client";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { Clock3, Menu, X } from "lucide-react";

export function Clock({ lang, city }: { lang: string; city: string }) {
  const [time, setTime] = useState("");
  useEffect(() => {
    const clock = new Intl.DateTimeFormat(lang === "fa" ? "fa-AF" : lang, {
      timeZone: "Asia/Kabul",
      hour: "numeric",
      minute: "2-digit",
      hour12: true,
    });
    const update = () => setTime(clock.format(new Date()));
    update();
    const timer = setInterval(update, 15000);
    return () => clearInterval(timer);
  }, [lang]);
  return (
    <span className="clock">
      <Clock3 className="icon" aria-hidden />
      {city} <bdi>{time}</bdi>
    </span>
  );
}
export function MenuBar({
  menu,
  children,
}: {
  menu: string;
  children: ReactNode;
}) {
  const [expanded, setExpanded] = useState(false);
  const nav = useRef<HTMLElement>(null);
  const hamburger = useRef<HTMLButtonElement>(null);

  function dismiss() {
    setExpanded(false);
    nav.current?.querySelectorAll("details").forEach((d) => {
      d.open = false;
    });
  }
  useEffect(() => {
    const handleOutside = (event: Event) => {
      if (!(event.target instanceof Element)) return;
      if (
        !nav.current?.contains(event.target) &&
        !hamburger.current?.contains(event.target)
      )
        dismiss();
      else if (event.type === "focusin") {
        const active = event.target.closest("details");
        nav.current?.querySelectorAll("details[open]").forEach((item) => {
          if (item !== active) item.removeAttribute("open");
        });
      }
    };
    const close = (e: KeyboardEvent) => {
      if (e.key !== "Escape" || document.querySelector("dialog[open]")) return;
      const d = nav.current?.querySelector<HTMLDetailsElement>("details[open]");
      if (d) {
        d.open = false;
        d.querySelector("summary")?.focus();
      } else if (hamburger.current?.getAttribute("aria-expanded") === "true") {
        dismiss();
        hamburger.current.focus();
      }
    };
    const breakpoint = matchMedia("(max-width:1060px)");
    breakpoint.addEventListener("change", dismiss);
    document.addEventListener("focusin", handleOutside);
    document.addEventListener("pointerdown", handleOutside);
    document.addEventListener("keydown", close);
    return () => {
      breakpoint.removeEventListener("change", dismiss);
      document.removeEventListener("focusin", handleOutside);
      document.removeEventListener("pointerdown", handleOutside);
      document.removeEventListener("keydown", close);
    };
  }, []);
  useEffect(() => {
    if (expanded)
      nav.current
        ?.querySelector<HTMLElement>("summary,a")
        ?.focus({ preventScroll: true });
  }, [expanded]);
  return (
    <>
      <nav
        className={expanded ? "primary expanded" : "primary"}
        id="nav"
        aria-label={menu}
        ref={nav}
        onClick={(e) => {
          if (e.target instanceof Element && e.target.closest("a")) dismiss();
        }}
      >
        {children}
      </nav>
      <div className="controls">
        <button
          ref={hamburger}
          id="hamburger"
          aria-label={menu}
          aria-controls="nav"
          aria-expanded={expanded}
          onClick={() => (expanded ? dismiss() : setExpanded(true))}
        >
          <Menu className="icon" aria-hidden />
          <X className="icon" aria-hidden />
        </button>
      </div>
    </>
  );
}
