import Hero from "./components/Hero";
import dynamic from "next/dynamic";
import MyApp from "./components/MyApp";

const Header = dynamic(() => import("./components/Header"), {
  loading: () => (
    <header className="sticky top-0 z-40 h-[72px] border-b border-[#DCE6EF]/80 bg-[#F5F9FC]/95 backdrop-blur" />
  ),
  ssr: true,
});

const Services = dynamic(() => import("./components/Services"), {
  loading: () => <div className="h-96 animate-pulse bg-[#F5F9FC]" />,
});

const HowItWorks = dynamic(() => import("./components/HowItWorks"), {
  loading: () => <div className="h-96 animate-pulse bg-[#F5F9FC]" />,
});

const VerifiedProfessionals = dynamic(
  () => import("./components/VerifiedProfessionals"),
  {
    loading: () => <div className="h-96 animate-pulse bg-[#F5F9FC]" />,
  },
);

const CompletedProjects = dynamic(
  () => import("./components/CompletedProjects"),
  {
    loading: () => <div className="h-96 animate-pulse bg-[#F5F9FC]" />,
  },
);

const TrustSection = dynamic(() => import("./components/TrustSection"), {
  loading: () => <div className="h-64 animate-pulse bg-[#455575]" />,
});

const Locations = dynamic(() => import("./components/Locations"), {
  loading: () => <div className="h-64 animate-pulse bg-[#F5F9FC]" />,
});

const CTA = dynamic(() => import("./components/CTA"), {
  loading: () => <div className="h-64 animate-pulse bg-[#F5F9FC]" />,
});

const Footer = dynamic(() => import("./components/Footer"), {
  loading: () => <div className="h-32 animate-pulse bg-[#455575]" />,
});

export default function Page() {
  return (
    <div
      className="min-h-screen bg-[#F5F9FC] text-[#172B4D]"
      suppressHydrationWarning
    >
      <Header />
      <main suppressHydrationWarning>
        <Hero />
        <Services />
        <HowItWorks />
        <CompletedProjects />
        {/* <MyApp /> */}
        <VerifiedProfessionals />
        <Locations />
        <TrustSection />
        <CTA />
      </main>
      <Footer />
    </div>
  );
}

{/* <div
  // className="h-20 w-full bg-[#55B7DC]"
  style={{
    backgroundImage: `url("data:image/svg+xml,%3Csvg width='2600' height='100%' viewBox='0 0 40 40' fill='none' xmlns='http://www.w3.org/2000/svg'%3E%3Ccircle cx='20' cy='20' r='20' fill='%2355B7DC'/%3E%3C/svg%3E")`,
    backgroundRepeat: 'repeat',
  }}
> */}