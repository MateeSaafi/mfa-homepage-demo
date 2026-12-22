import { getLanguage, siteFor, type Route } from "@/lib/site";
import {
  Header,
  Hero,
  Services,
  News,
  Press,
  Footer,
} from "@/components/Homepage";
import { Tools } from "@/components/Tools";

export default async function Home(props: Route) {
  const site = siteFor(await getLanguage(props));
  return (
    <Tools model={site.tools}>
      <a className="skip" href="#main">
        {site.t.skip}
      </a>
      <Header site={site} />
      <main id="main">
        <Hero site={site} />
        <Services site={site} />
        <News site={site} />
        <Press site={site} />
      </main>
      <Footer site={site} />
    </Tools>
  );
}
