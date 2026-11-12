import { Hero } from "@/components/sections/Hero";
import { Deals } from "@/components/sections/Deals";
import { Platforms } from "@/components/sections/Platforms";
import { GiftCards } from "@/components/sections/GiftCards";
import { HowItWorks } from "@/components/sections/HowItWorks";
import { Newsletter } from "@/components/sections/Newsletter";

export default function Home() {
  return (
    <>
      <Hero />
      <Platforms />
      <Deals />
      <GiftCards />
      <HowItWorks />
      <Newsletter />
    </>
  );
}
