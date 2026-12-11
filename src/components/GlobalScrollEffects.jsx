import { useEffect } from "react";
import { useLocation } from "react-router-dom";

function GlobalScrollEffects() {
  const { pathname } = useLocation();

  useEffect(() => {
    if (!("IntersectionObserver" in window)) return undefined;

    const targets = Array.from(document.querySelectorAll("main > section, main > article, footer"))
      .filter((element) => !element.closest(".hero-shell, .learning-journey-section, .scroll-reveal")
        && !element.querySelector(".scroll-reveal")
        && element.getBoundingClientRect().top > window.innerHeight + 64);

    const observer = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-revealed");
          observer.unobserve(entry.target);
        }
      }
    }, { rootMargin: "0px 0px 64px 0px" });

    for (const target of targets) {
      target.classList.add("unlox-scroll-target");
      observer.observe(target);
    }
    return () => {
      observer.disconnect();
      for (const target of targets) target.classList.remove("unlox-scroll-target", "is-revealed");
    };
  }, [pathname]);

  return null;
}

export default GlobalScrollEffects;
