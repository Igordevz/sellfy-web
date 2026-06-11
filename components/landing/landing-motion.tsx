"use client";

import { useLayoutEffect, type ReactNode } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

interface LandingMotionProps {
  children: ReactNode;
}

export function LandingMotion({ children }: LandingMotionProps) {
  useLayoutEffect(() => {
    const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReducedMotion) return;

    const ctx = gsap.context(() => {
      gsap.from("[data-landing-header]", {
        y: -16,
        opacity: 0,
        duration: 0.7,
        ease: "power3.out",
      });

      gsap.from(".landing-hero-item", {
        y: 36,
        opacity: 0,
        duration: 0.85,
        stagger: 0.1,
        ease: "power3.out",
        delay: 0.08,
      });

      gsap.from(".landing-hero-visual", {
        x: 48,
        opacity: 0,
        duration: 1,
        ease: "power3.out",
        delay: 0.2,
      });

      gsap.from(".landing-hero-float", {
        y: 16,
        opacity: 0,
        duration: 0.8,
        ease: "back.out(1.6)",
        delay: 0.75,
      });

      gsap.utils.toArray<HTMLElement>("[data-landing-reveal]").forEach((element) => {
        gsap.from(element, {
          scrollTrigger: {
            trigger: element,
            start: "top 86%",
            toggleActions: "play none none none",
          },
          y: 40,
          opacity: 0,
          duration: 0.8,
          ease: "power2.out",
        });
      });

      gsap.utils.toArray<HTMLElement>("[data-landing-stagger]").forEach((container) => {
        const items = container.querySelectorAll("[data-landing-stagger-item]");
        if (!items.length) return;

        gsap.from(items, {
          scrollTrigger: {
            trigger: container,
            start: "top 82%",
            toggleActions: "play none none none",
          },
          y: 28,
          opacity: 0,
          duration: 0.65,
          stagger: 0.08,
          ease: "power2.out",
        });
      });

      gsap.to(".calc-float-coin", {
        y: -10,
        duration: 2.4,
        repeat: -1,
        yoyo: true,
        ease: "sine.inOut",
        stagger: 0.35,
      });

      gsap.to("[data-landing-glow]", {
        scale: 1.04,
        opacity: 0.9,
        duration: 3,
        repeat: -1,
        yoyo: true,
        ease: "sine.inOut",
        transformOrigin: "50% 50%",
      });
    });

    return () => ctx.revert();
  }, []);

  return <>{children}</>;
}
