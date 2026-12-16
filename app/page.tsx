import { Header } from "@/components/Header";
import { SmoothScroll } from "@/components/SmoothScroll";
import { Hero } from "@/components/Hero";
import { Story } from "@/components/Story";
import { Menu } from "@/components/Menu";
import { FeedMe } from "@/components/FeedMe";
import { District } from "@/components/District";
import { WhatsOn } from "@/components/WhatsOn";
import { Gallery } from "@/components/Gallery";
import { Questions } from "@/components/Questions";
import { FindUs } from "@/components/FindUs";

export default function Page() {
  return (
    <>
      <a className="skip" href="#main">Skip to content</a>
      <SmoothScroll />
      <Header />
      <main id="main" tabIndex={-1}>
        <Hero />
        <Story />
        <Menu />
        <FeedMe />
        <District />
        <WhatsOn />
        <Gallery />
        <Questions />
        <FindUs />
      </main>
    </>
  );
}
