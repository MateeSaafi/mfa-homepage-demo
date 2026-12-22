import type { ReactNode } from "react";
import {
  Info,
  ArrowUpRight,
  ArrowUp,
  ArrowRight,
  ChevronDown,
  Images,
  MapPin,
  Mail,
  Phone,
} from "lucide-react";
import {
  type Site,
  type LinkInfo,
  consulate,
  palace,
  route,
  langTag,
} from "@/lib/site";
import { languages } from "@/content/ui";
import { ServiceArt } from "./ServiceArt";
import { MenuBar, Clock } from "./Navigation";
import { MissionSelect } from "./MissionSelect";
import { serviceCopy } from "@/content/services";
import { HomeSearch, Trigger } from "./Tools";

type Props = { site: Site };
function External() {
  return <ArrowUpRight className="icon flip" aria-hidden />;
}
function Arrow() {
  return <ArrowRight className="icon flip" aria-hidden />;
}
function Links({ items }: { items: LinkInfo[] }) {
  return items.map((a) => (
    <a key={a.url} href={a.url}>
      {a.text}
      <External />
    </a>
  ));
}
function Missions({ site: { links, t } }: Props) {
  return (
    <Trigger kind="missions" href={links.missions.url}>
      {t.find}
      <MapPin className="icon" aria-hidden />
    </Trigger>
  );
}
function Drop({ title, children }: { title: string; children: ReactNode }) {
  return (
    <details className="drop" name="site-navigation">
      <summary>
        {title}
        <ChevronDown className="icon" aria-hidden />
      </summary>
      <div className="drop-body">{children}</div>
    </details>
  );
}
export function Header({ site }: Props) {
  const { t, lang, links: l, tools } = site;
  return (
    <header>
      <div className="utility">
        <div className="wrap util-inner">
          <a className="demo" href={site.site}>
            <Info className="icon" aria-hidden />
            {t.preview}
            <span className="bar" />
            <span className="official">{t.official}</span>
            <External />
          </a>
          <div className="tools">
            <nav className="langs" aria-label={tools.extra.languages} dir="ltr">
              {Object.entries(languages).map(([c, label]) => {
                const code = c as Site["lang"];
                return (
                  <a
                    key={code}
                    href={route(code)}
                    lang={langTag(code)}
                    hrefLang={langTag(code)}
                    aria-current={lang === code ? "page" : undefined}
                  >
                    {label}
                  </a>
                );
              })}
            </nav>
          </div>
        </div>
      </div>
      <div className="wrap mast">
        <a className="brand" href={route(lang)}>
          <img src="/media/emblem.webp" width={60} height={60} alt="" />
          <span>
            <strong>{t.title}</strong>
            <small>{t.state}</small>
          </span>
        </a>
        <MenuBar menu={t.menu}>
          <Drop title={t.service}>
            <Links items={site.services} />
            <a href={consulate}>
              {serviceCopy[lang].all}
              <External />
            </a>
          </Drop>
          <a href="#embassies">{serviceCopy[lang].find}</a>
          <Drop title={t.ministry}>
            <Links items={site.ministry} />
            <Missions site={site} />
          </Drop>
          <Drop title={l.country.text}>
            <Links items={site.country} />
          </Drop>

          <Drop title={t.media}>
            <a href="#news">
              {t.updates}
              <Arrow />
            </a>
            <a href="#press">
              {t.press}
              <Arrow />
            </a>
            <Links items={site.media} />
            <Trigger kind="gallery" href={palace}>
              {tools.extra.gallery}
              <Images className="icon" aria-hidden />
            </Trigger>
          </Drop>
          <a href="#contact">{t.contact}</a>
        </MenuBar>
      </div>
    </header>
  );
}
export function Hero({ site: { t, lang, services } }: Props) {
  const copy = serviceCopy[lang];
  return (
    <section className="hero" aria-labelledby="hero-title">
      <img
        className="skyline"
        src="/media/kabul.svg"
        width={900}
        height={450}
        alt=""
        fetchPriority="high"
      />
      <div className="wrap">
        <div className="intro">
          <h1 id="hero-title">{copy.question}</h1>
          <p>{copy.summary}</p>
          <HomeSearch placeholder={t.placeholder} label={copy.search} />
          <nav className="quick" aria-label={copy.shortcuts}>
            <span>{copy.shortcuts}</span>
            <a href={services[0].url}>{t.services[0]}</a>
            <a href={services[1].url}>{t.services[1]}</a>
            <a href="#embassies">{copy.find}</a>
          </nav>
        </div>
      </div>
    </section>
  );
}
export function Services({ site: { lang, services, t, links, tools } }: Props) {
  const copy = serviceCopy[lang];
  return (
    <div className="wrap services">
      <section aria-labelledby="service-heading" id="services">
        <div className="section-top">
          <h2 id="service-heading">{t.service}</h2>
          <a href={consulate}>
            {copy.all}
            <External />
          </a>
        </div>
        <ul className="task-list">
          {services.map((a, j) => (
            <li key={a.url}>
              <a href={a.url}>
                <ServiceArt index={j} />
                <span>
                  <strong>{copy.tasks[j]}</strong>
                  <small>{copy.descriptions[j]}</small>
                </span>
                <External />
              </a>
            </li>
          ))}
        </ul>
      </section>
      <section
        className="embassies"
        id="embassies"
        aria-labelledby="embassy-heading"
      >
        <h2 id="embassy-heading">{t.directory}</h2>
        <p>{copy.how}</p>
        <MissionSelect
          label={copy.select}
          action={copy.go}
          countries={tools.countries.map(({ text, url }) => ({ text, url }))}
        />
        <Trigger className="browse" kind="missions" href={links.missions.url}>
          {copy.browse}
          <Arrow />
        </Trigger>
      </section>
    </div>
  );
}
export function News({ site: { t, articles, links } }: Props) {
  return (
    <section id="news" className="wrap news">
      <div className="section-top">
        <h2>{t.updates}</h2>
        <a href={links.news.url}>
          {t.all}
          <Arrow />
        </a>
      </div>
      <div className="news-grid">
        {articles.map((a, j) => (
          <article key={a.url}>
            <a href={a.url}>
              <picture className="frame">
                {j > 0 && (
                  <source
                    media="(max-width: 700px)"
                    type="image/avif"
                    srcSet={`/media/news-${j}-thumb.avif`}
                  />
                )}
                <source type="image/avif" srcSet={`/media/news-${j}.avif`} />
                <img
                  src={`/media/news-${j}.webp`}
                  width={760}
                  height={466}
                  alt=""
                  loading="lazy"
                  decoding="async"
                />
              </picture>
              <time dateTime={a.date}>{a.when}</time>
              <h3>
                {a.text} <External />
              </h3>
            </a>
          </article>
        ))}
      </div>
    </section>
  );
}
export function Press({ site: { t, links, remarks } }: Props) {
  return (
    <section className="press" id="press">
      <div className="wrap press-inner">
        <div>
          <h2>{t.press}</h2>
          <a href={links.remarks.url}>
            {t.more}
            <Arrow />
          </a>
        </div>
        <div className="bulletins">
          {remarks.map((a) => (
            <a key={a.url} href={a.url}>
              <time dateTime={a.date}>{a.when}</time>
              <span>{a.text}</span>
              <External />
            </a>
          ))}
        </div>
      </div>
    </section>
  );
}
export function Footer({ site }: Props) {
  const { t, links, services, ministry, media } = site;
  return (
    <footer id="contact">
      <div className="wrap">
        <div className="foot-grid">
          <div>
            <h2>{t.contact}</h2>
            <Clock city={t.city} lang={site.lang} />
            <a href={site.map}>
              <MapPin className="icon" aria-hidden />
              {t.address}
            </a>
            <a href="tel:+93202100381">
              <Phone className="icon" aria-hidden />
              <bdi>+93 (0)20 210 0381</bdi>
            </a>
            <a href="mailto:info@mfa.gov.af">
              <Mail className="icon" aria-hidden />
              info@mfa.gov.af
            </a>
            <a href={links.contact.url}>
              {t.details}
              <External />
            </a>
          </div>
          <div>
            <h3>{t.ministry}</h3>
            <Links items={ministry} />
            <Missions site={site} />
          </div>
          <div>
            <h3>{t.media}</h3>
            <Links items={media} />
            <Trigger kind="gallery" href={palace}>
              {t.palace}
              <Images className="icon" aria-hidden />
            </Trigger>
          </div>
          <div>
            <h3>{t.service}</h3>
            <Links items={[...services, links.info]} />
          </div>
        </div>
        <div className="colophon">
          <p>
            {t.notice}{" "}
            <a href={site.site}>
              mfa.gov.af <External />
            </a>
          </p>
          <a href="#top" aria-label={t.top}>
            <ArrowUp className="icon" aria-hidden />
          </a>
        </div>
      </div>
    </footer>
  );
}
