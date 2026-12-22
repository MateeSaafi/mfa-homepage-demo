import { serviceCopy } from "@/content/services";
import { ui, languages } from "@/content/ui";
import { interactions } from "@/content/interactions";
import en from "@/content/en.json";
import fa from "@/content/fa.json";
import ps from "@/content/ps.json";
import ar from "@/content/ar.json";
import news from "@/content/news.json";
import { notFound } from "next/navigation";

export type Language = keyof typeof languages;
export type LinkInfo = { text: string; url: string };
export type Result = LinkInfo & { keywords?: string };
export type Route = { params: Promise<{ language?: string[] }> };
export const localeCodes = Object.keys(languages) as Language[];
const sources = { en, fa, ps, ar };
export const route = (code: Language) => (code === "en" ? "/" : `/${code}/`);
export const langTag = (code: Language) => (code === "fa" ? "fa-AF" : code);
export const consulate = "https://econsulate.mfa.gov.af/";
export const palace = "https://mfa.gov.af/en/page/32680/";
export async function getLanguage({ params }: Route): Promise<Language> {
  const path = (await params).language ?? [];
  const lang = localeCodes.find(
    (k) => route(k) === (path.length ? "/" + path.join("/") + "/" : "/"),
  );
  if (!lang) notFound();
  return lang;
}
const dates = { en: "en-GB", ps: "ps-AF", fa: "fa-AF", ar: "ar" };
const groups = {
  ministry: ["history", "minister", "structure", "policy"],
  country: ["background", "emblem", "invest", "holiday"],
  media: ["statements", "photos", "videos", "magazine", "accredit"],
} as const;
const servicePaths = [
  "InfoVisa",
  "InfoPassport",
  "DocumentVerification",
  "InfoRoadPass",
];
const serviceTerms = [
  "visa requirements application apply evisa visas ویزا ویزه ویزه‌ګانې تأشيرة فيزا",
  "passport renewal application apply requirements passports پاسپورت پاسپورټ تمدید تجديد جواز سفر",
  "verification verify authentication attestation legalisation legalization documents تصدیق تایید تصديق",
  "roadpass road pass car vehicle permit",
];
const aliases: Record<string, string> = {
  ae: "UAE Emirates Dubai Abu Dhabi",
  tr: "Turkey Ankara",
  cz: "Czech Republic",
  sa: "KSA",
  de: "آلمان",
  nl: "Holland",
  pk: "Islamabad Peshawar",
  ir: "Tehran Mashhad",
};
export function siteFor(lang: Language) {
  const { site, links, stories, statements, map, missions } = sources[lang];
  const t = ui[lang],
    extra = interactions[lang];
  const fmt = new Intl.DateTimeFormat(dates[lang], {
    day: "numeric",
    month: "long",
    year: "numeric",
    calendar: "gregory",
    timeZone: "UTC",
  });
  const articles = stories.map((a, j) => ({
    ...a,
    keywords: a.text,
    text: t.stories[j],
    date: news[j].date,
    when: fmt.format(new Date(news[j].date)),
  }));
  const remarks = statements.map((a, j) => {
    const date = ["2026-12-14", "2026-12-06", "2026-11-02"][j];
    return {
      ...a,
      keywords: a.text,
      text: t.statements[j],
      date,
      when: fmt.format(new Date(date)),
    };
  });
  const services = servicePaths.map((name, j) => ({
    text: t.services[j],
    url: consulate + name + ".aspx",
    keywords: [
      serviceTerms[j],
      ...localeCodes.flatMap((key) => [
        ui[key].services[j],
        serviceCopy[key].tasks[j],
      ]),
    ].join(" "),
  }));
  const ministry = groups.ministry.map((k) => links[k]),
    country = groups.country.map((k) => links[k]),
    media = groups.media.map((k) => links[k]);
  const countries = missions
    .map(({ code, text, url }) => {
      const otherNames = localeCodes.map(
        (key) =>
          sources[key].missions.find((entry) => entry.code === code)!.text,
      );
      return {
        text,
        url,
        keywords: [...otherNames, aliases[code] || ""].join(" "),
      };
    })
    .sort((a, b) => a.text.localeCompare(b.text, lang));
  const pages: Result[] = [
    ...services,
    { text: t.service, url: consulate },
    ...articles,
    ...remarks,
    ...ministry,
    ...country,
    ...media,
    links.news,
    links.remarks,
    links.info,
    {
      text: t.details,
      url: links.contact.url,
      keywords: t.contact + " " + t.address,
    },
  ];
  if (lang === "en")
    pages.push(...news.slice(3).map(({ title: text, url }) => ({ text, url })));
  const tools = {
    lang,
    missions: links.missions.url,
    countries,
    pages,
    extra,
    labels: {
      search: t.search,
      placeholder: t.placeholder,
      directory: t.directory,
      country: t.country,
      empty: t.empty,
      open: t.open,
      close: t.close,
      next: t.next,
      prev: t.prev,
      palace: t.palace,
      find: t.find,
    },
  };
  return {
    lang,
    site,
    t,
    links,
    articles,
    remarks,
    map,
    services,
    ministry,
    country,
    media,
    tools,
  };
}
export type Site = ReturnType<typeof siteFor>;
