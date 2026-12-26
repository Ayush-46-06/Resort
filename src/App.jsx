import { useCallback, useEffect, useState } from "react";
import Navbar from "./components/Navbar";
import Home from "./components/Home";
import About from "./Pages/About";
import ServicesPage from "./Pages/ServicesPage";
import PackagesPage from "./Pages/PackagesPage";
import Gallery from "./Pages/Gallery";
import Contact from "./Pages/Contact";
import Book from "./Pages/Book";
import Admin from "./Pages/Admin";
import Footer from "./components/Footer";
import FloatingConcierge from "./components/FloatingConcierge";

const PAGE_HASHES = new Set([
  "#home",
  "#about",
  "#services",
  "#packages",
  "#gallery",
  "#contact",
  "#book-now",
  "#admin",
]);

function getPageFromLocation() {
  const hash = window.location.hash.toLowerCase();
  const path = window.location.pathname.toLowerCase();

  if (hash === "#admin" || path.endsWith("/admin")) return "admin";
  if (hash === "#book-now" || path.endsWith("/book")) return "book";
  if (hash === "#about" || path.endsWith("/about")) return "about";
  if (hash === "#services" || path.endsWith("/services")) return "services";
  if (hash === "#packages" || path.endsWith("/packages")) return "packages";
  if (hash === "#gallery" || path.endsWith("/gallery")) return "gallery";
  if (hash === "#contact" || path.endsWith("/contact")) return "contact";
  return "home";
}

export default function App() {
  const [activePage, setActivePage] = useState(getPageFromLocation);

  useEffect(() => {
    const syncFromHash = () => {
      const nextPage = getPageFromLocation();
      setActivePage(nextPage);
      if (PAGE_HASHES.has(window.location.hash.toLowerCase())) {
        window.scrollTo({ top: 0, behavior: "smooth" });
      }
    };

    window.addEventListener("hashchange", syncFromHash);
    window.addEventListener("popstate", syncFromHash);
    return () => {
      window.removeEventListener("hashchange", syncFromHash);
      window.removeEventListener("popstate", syncFromHash);
    };
  }, []);

  const handleNavigate = useCallback((page, href) => {
    setActivePage(page);

    if (href) {
      const targetUrl =
        window.location.pathname !== "/" && PAGE_HASHES.has(href.toLowerCase())
          ? `/${href}`
          : href;
      if (targetUrl !== window.location.pathname + window.location.hash && href !== window.location.hash) {
        window.history.pushState(null, "", targetUrl);
      }
    }

    if (href && href.startsWith("#") && !PAGE_HASHES.has(href.toLowerCase())) {
      setTimeout(() => {
        document.querySelector(href)?.scrollIntoView({ behavior: "smooth" });
      }, 60);
    } else {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  }, []);

  return (
    <>
      <Navbar activePage={activePage} onNavigate={handleNavigate} />
      <main>
        {activePage === "admin" ? (
          <Admin onNavigate={handleNavigate} />
        ) : activePage === "book" ? (
          <Book onNavigate={handleNavigate} />
        ) : activePage === "about" ? (
          <About onNavigate={handleNavigate} />
        ) : activePage === "services" ? (
          <ServicesPage />
        ) : activePage === "packages" ? (
          <PackagesPage />
        ) : activePage === "gallery" ? (
          <Gallery />
        ) : activePage === "contact" ? (
          <Contact />
        ) : (
          <Home />
        )}
      </main>
      <Footer onNavigate={handleNavigate} />
      {activePage !== "admin" && <FloatingConcierge />}
    </>
  );
}
