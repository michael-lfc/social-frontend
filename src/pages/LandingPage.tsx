import CallToAction from '../components/landing/CallToAction';
import Features from '../components/landing/Features';
import Hero from '../components/landing/Hero';
import HowItWorks from '../components/landing/HowItWorks';
import LandingNavbar from '../components/landing/LandingNavbar';

export default function LandingPage() {
  return (
    <div>
      <LandingNavbar />
      <Hero />
      <Features />
      <HowItWorks />
      <CallToAction />
    </div>
  );
}