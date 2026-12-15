import { Suspense } from "react";
import Hero from "@/app/components/HomeCom/Hero";
import MissionBlock from "@/app/components/HomeCom/MissionBlock";
import { DIASPORA_PROFILES_ENABLED } from "@/lib/diasporaFlag";
import dynamic from "next/dynamic";
// Below-fold sections — loaded lazily after initial paint to minimize main-thread blocking (TBT)
const PresidentialLetter = dynamic(() => import("@/app/components/HomeCom/PresidentialLetter"));
const ChairmanMessage = dynamic(() => import("@/app/components/HomeCom/ChairmanMessage"));
const WhoWeAre = dynamic(() => import("@/app/components/HomeCom/WhoWeAre"));
const BlogsAndArticles = dynamic(() => import("@/app/components/HomeCom/BlogsAndArticles"));
const AlliedOrganizations = dynamic(() => import("@/app/components/HomeCom/AliiedOrganizations"));
const HouseOfCorruption = dynamic(() => import("@/app/components/HomeCom/HouseOfCorruption"));
const HouseOfCards = dynamic(() => import("@/app/components/HomeCom/HouseOfCards"));
const Media = dynamic(() => import("@/app/components/HomeCom/Media"));
const CTASection = dynamic(() => import("@/app/components/CommonCom/CTASection"));
const JoinAlefModal = dynamic(() => import("@/app/components/HomeCom/JoinAlefModal"));

async function DiasporaSpotlightSlot() {
  if (!DIASPORA_PROFILES_ENABLED) return null;
  const { default: WeeklySpotlight } = await import("@/app/components/Diaspora/WeeklySpotlight");
  return <WeeklySpotlight />;
}

export default function Home() {
  return (
    <main>
      <Hero />
      <MissionBlock />
      <JoinAlefModal />
      <Suspense fallback={null}>
        <PresidentialLetter />
        <ChairmanMessage />
        <WhoWeAre />
        <DiasporaSpotlightSlot />
        <CTASection type="subscribe" />
        <HouseOfCorruption />
        <HouseOfCards />
        <CTASection type="donate" />
        <BlogsAndArticles />
        <CTASection type="join" />
        <AlliedOrganizations />
        <Media />
      </Suspense>
    </main>
  );
}