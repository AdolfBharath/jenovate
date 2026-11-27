import { useEffect, useRef, useState } from "react";
import "./ScrollReveal.css";

function ScrollReveal({ children }) {
  const elementRef = useRef(null);
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const element = elementRef.current;
    if (!element) return undefined;

    if (!("IntersectionObserver" in window)) {
      setIsVisible(true);
      return undefined;
    }

    let fallbackTimeout = window.setTimeout(() => setIsVisible(true), 800);
    const reveal = () => {
      window.clearTimeout(fallbackTimeout);
      setIsVisible(true);
    };

    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        reveal();
        observer.unobserve(entry.target);
      }
    }, { threshold: 0.12, rootMargin: "0px 0px -5% 0px" });

    observer.observe(element);
    return () => {
      window.clearTimeout(fallbackTimeout);
      observer.disconnect();
    };
  }, []);

  return <div className={`scroll-reveal ${isVisible ? "is-visible" : ""}`} ref={elementRef}>{children}</div>;
}

export default ScrollReveal;
