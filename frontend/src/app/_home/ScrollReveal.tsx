"use client";

import { useEffect } from "react";

export default function ScrollReveal({ containerId }: { containerId: string }) {
  useEffect(() => {
    const container = document.getElementById(containerId);
    if (!container) return;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const running = new Set<Animation>();
    const observer = new IntersectionObserver((entries) => {
      for (const { target, isIntersecting } of entries) {
        if (!isIntersecting) continue;
        observer.unobserve(target);
        if (reducedMotion.matches || target.matches(":focus-within")) continue;

        const animation = target.animate(
          [{ translate: "0 18px" }, { translate: "0 0" }],
          {
            delay: target.getAttribute("data-landing-reveal") === "late" ? 65 : 0,
            duration: 540,
            easing: "cubic-bezier(0.22, 1, 0.36, 1)",
            fill: "backwards",
          },
        );
        running.add(animation);
        void animation.finished.then(
          () => running.delete(animation),
          () => running.delete(animation),
        );
      }
    });

    for (const target of container.querySelectorAll("[data-landing-reveal]")) {
      const bounds = target.getBoundingClientRect();
      if (bounds.top >= window.innerHeight) observer.observe(target);
    }

    const stopMotion = () => {
      for (const animation of running) animation.cancel();
      running.clear();
    };
    const onPreferenceChange = () => {
      if (reducedMotion.matches) stopMotion();
    };
    reducedMotion.addEventListener("change", onPreferenceChange);

    const parallax = container.querySelector<HTMLElement>("[data-landing-parallax]");
    const parallaxSection = parallax?.closest("section");
    const parallaxMedia = window.matchMedia("(min-width: 768px) and (prefers-reduced-motion: no-preference)");
    let frame = 0;
    const updateParallax = () => {
      if (frame || !parallax || !parallaxSection || !parallaxMedia.matches) return;
      frame = window.requestAnimationFrame(() => {
        frame = 0;
        const { top, height } = parallaxSection.getBoundingClientRect();
        const viewport = window.innerHeight;
        const progress = Math.min(1, Math.max(0, (viewport - top) / (viewport + height)));
        parallax.style.transform = `translateY(${18 - progress * 36}px)`;
      });
    };
    const updateParallaxListeners = () => {
      window.removeEventListener("scroll", updateParallax);
      window.removeEventListener("resize", updateParallax);
      window.cancelAnimationFrame(frame);
      frame = 0;
      if (parallax && parallaxMedia.matches) {
        window.addEventListener("scroll", updateParallax, { passive: true });
        window.addEventListener("resize", updateParallax);
        updateParallax();
      } else {
        parallax?.style.removeProperty("transform");
      }
    };
    parallaxMedia.addEventListener("change", updateParallaxListeners);
    updateParallaxListeners();

    return () => {
      observer.disconnect();
      reducedMotion.removeEventListener("change", onPreferenceChange);
      parallaxMedia.removeEventListener("change", updateParallaxListeners);
      window.removeEventListener("scroll", updateParallax);
      window.removeEventListener("resize", updateParallax);
      window.cancelAnimationFrame(frame);
      parallax?.style.removeProperty("transform");
      stopMotion();
    };
  }, [containerId]);

  return null;
}
