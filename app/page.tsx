import HeroSlider from "../components/home/HeroSlider";
import ShopByCategory from "../components/home/ShopByCategory";
import FeaturedProducts from "../components/home/FeaturedProducts";
import SpecialOffers from "../components/home/SpecialOffers";
import WhyChoose from "../components/home/WhyChoose";
import HowItWorks from "../components/home/HowItWorks";

export default function Home() {
  return (
    <main className="bg-background">
      <HeroSlider />
      <ShopByCategory />
      <FeaturedProducts />
      <SpecialOffers />
      <WhyChoose />
      <HowItWorks />
    </main>
  );
}
