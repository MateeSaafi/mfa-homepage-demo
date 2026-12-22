"use client";

import { useState } from "react";
import { ArrowUpRight, ChevronDown, MapPin } from "lucide-react";
import type { LinkInfo } from "@/lib/site";

type Props = { countries: LinkInfo[]; label: string; action: string };

export function MissionSelect({ countries, label, action }: Props) {
  const [destination, setDestination] = useState("");
  return (
    <div className="country-picker">
      <label className="country-field">
        <MapPin className="icon" aria-hidden />
        <select
          id="country"
          aria-label={label}
          value={destination}
          onChange={(event) => setDestination(event.target.value)}
        >
          <option value="">{label}</option>
          {countries.map(({ text, url }) => (
            <option key={url} value={url}>
              {text}
            </option>
          ))}
        </select>
        <ChevronDown className="icon" aria-hidden />
      </label>
      {destination ? (
        <a className="country-go" href={destination}>
          {action}
          <ArrowUpRight className="icon flip" aria-hidden />
        </a>
      ) : (
        <button className="country-go" disabled>
          {action}
          <ArrowUpRight className="icon flip" aria-hidden />
        </button>
      )}
    </div>
  );
}
