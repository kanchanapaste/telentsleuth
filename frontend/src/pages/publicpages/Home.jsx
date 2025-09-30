import React from "react";
import GlassyNavbar from "@/components/mycomponets/GlassyNavbar";
import TrueFocus from "@/components/ReactBits/TrueFocus";
import Aurora from "@/components/ReactBits/Aurora";
import { useSelector } from "react-redux";

function HomePage() {
  const { isAuthenticated } = useSelector((state) => state.auth);
  return (
    <div className="relative min-h-screen flex flex-col items-center  text-white">
      <Aurora
        colorStops={["#002b5c", "#00509e", "#002b5c"]}
        blend={0.5}
        amplitude={1.5}
        speed={1}
      />
      <GlassyNavbar isAuthenticated={isAuthenticated} />

      {/* Main Content Section */}
      <div className="w-full max-w-6xl px-6 pt-32 flex flex-col md:flex-row items-start justify-start">
        {/* Left Side - Welcome Text & TrueFocus */}
        <div className="md:w-1/2 text-left">
          <h1 className="text-5xl md:text-7xl font-extrabold leading-tight">
            WELCOME TO
          </h1>
          <div className="mt-4">
            <TrueFocus
              sentence="unkown unkown"
              manualMode={false}
              blurAmount={5}
              borderColor="blue"
              animationDuration={2}
              pauseBetweenAnimations={1}
            />
          </div>
        </div>
      </div>
    </div>
  );
}

export default HomePage;
