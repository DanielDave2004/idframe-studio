import { useEffect, useState } from "react";
import { clearPhotos, loadPhoto, savePhoto } from "../lib/photoSession";
import { useTheme } from "./useTheme";

type Photo = { url: string; name: string };
type Page = "homepage" | "studiopage";
const pageFromLocation = (): Page =>
  window.location.pathname === "/studiopage" ? "studiopage" : "homepage";

export function useAppSession() {
  const [photo, setPhoto] = useState<Photo | null>(null);
  const [page, setPage] = useState<Page>(pageFromLocation);
  const [restoring, setRestoring] = useState(true);
  const [error, setError] = useState("");
  const { dark, setDark } = useTheme();
  const [help, setHelp] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [expandedFaq, setExpandedFaq] = useState<number | null>(0);
  useEffect(() => {
    // Keep direct links, refreshes, and browser back/forward in sync with React.
    // Keep the homepage at the root URL. Existing /homepage links still work.
    if (window.location.pathname === "/homepage")
      window.history.replaceState(
        null,
        "",
        "/" + window.location.search + window.location.hash,
      );
    const onPopState = () => setPage(pageFromLocation());
    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
  }, []);
  const navigate = (next: Page, anchor?: string) => {
    const url = `${next === "homepage" ? "/" : "/studiopage"}${anchor ? `#${anchor}` : ""}`;
    window.history.pushState(null, "", url);
    setPage(next);
    setMenuOpen(false);
    window.requestAnimationFrame(() => {
      if (anchor)
        document.getElementById(anchor)?.scrollIntoView({ behavior: "smooth" });
      else window.scrollTo({ top: 0, behavior: "auto" });
    });
  };
  const goToSection = (section: string) => {
    if (page !== "homepage") navigate("homepage", section);
    else
      document.getElementById(section)?.scrollIntoView({ behavior: "smooth" });
    setMenuOpen(false);
  };
  useEffect(() => {
    let active = true;
    loadPhoto("original")
      .then((saved) => {
        if (active && saved)
          setPhoto({ url: URL.createObjectURL(saved.blob), name: saved.name });
      })
      .catch((error) => console.warn("Could not restore photo session:", error))
      .finally(() => {
        if (active) setRestoring(false);
      });
    return () => {
      active = false;
    };
  }, []);
  useEffect(
    () => () => {
      if (photo) URL.revokeObjectURL(photo.url);
    },
    [photo],
  );
  const onUpload = (file: File) => {
    setPhoto({ url: URL.createObjectURL(file), name: file.name });
    setError("");
    navigate("studiopage");
    void clearPhotos()
      .then(() => savePhoto("original", file, file.name))
      .catch((error) =>
        console.warn("Photo session could not be saved:", error),
      );
  };
  const scrollToUpload = () => goToSection("start");
  const studioActive = page === "studiopage";
  return {
    photo,
    page,
    restoring,
    error,
    setError,
    dark,
    setDark,
    help,
    setHelp,
    menuOpen,
    setMenuOpen,
    expandedFaq,
    setExpandedFaq,
    navigate,
    goToSection,
    onUpload,
    scrollToUpload,
    studioActive,
  };
}
