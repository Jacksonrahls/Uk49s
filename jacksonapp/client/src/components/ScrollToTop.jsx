import { useEffect } from "react";
import { useLocation } from "react-router-dom";

// Scrolls the window back to the top whenever the route changes, so navigating
// to a new page always starts at the top instead of keeping the old scroll
// position. Uses "instant" so the global `scroll-behavior: smooth` CSS doesn't
// animate the jump between pages.
export default function ScrollToTop() {
  const { pathname } = useLocation();

  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: "instant" });
  }, [pathname]);

  return null;
}