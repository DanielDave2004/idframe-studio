import { useCallback, useEffect, useRef, useState } from "react";
import type { Area, Point } from "react-easy-crop";
import type { Background, Format, PixelCrop } from "../types/photo";
import { exportPhoto } from "../lib/imageProcessing";
import {
  generateStudioPhoto,
  type StudioModel,
  type OutfitChoice,
} from "../lib/cloudflarePhoto";
import { enhancePhotoInPython, verifyFaceInPython } from "../lib/pythonPhoto";
import { clearGenerated, loadPhoto, savePhoto } from "../lib/photoSession";
import { detectPrimaryFace } from "../lib/faceDetection";
import { useGenerationQuota } from "./useGenerationQuota";
import { usePhotoExport } from "./usePhotoExport";

// Decode the image before swapping it into the visible editor.
function preloadPortrait(url: string): Promise<void> {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.onerror = () =>
      reject(
        new Error("Could not read the generated portrait. Please try again."),
      );
    image.onload = () => {
      if (typeof image.decode === "function")
        image.decode().then(resolve, reject);
      else resolve();
    };
    image.src = url;
  });
}

export function usePhotoEditor({
  imageUrl,
  fileName,
  onError,
}: {
  imageUrl: string;
  fileName: string;
  onError: (message: string) => void;
}) {
  const [crop, setCrop] = useState<Point>({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(1);
  const [background, setBackground] = useState<Background>("white");
  const [outfit, setOutfit] = useState<OutfitChoice>("male");
  const [format, setFormat] = useState<Format>("png");
  const [cropResult, setCropResult] = useState<{
    source: string;
    pixels: PixelCrop;
  } | null>(null);
  const [cloudBusy, setCloudBusy] = useState(false);
  const [studioModel, setStudioModel] = useState<StudioModel>("klein");
  const [generatedUrl, setGeneratedUrl] = useState<string | null>(null);
  const ownedUrls = useRef(new Set<string>());
  const mounted = useRef(false);
  const generating = useRef(false);
  const [previousSource, setPreviousSource] = useState<string | null>(null);
  const [loadedSource, setLoadedSource] = useState<string | null>(null);
  const newPhotoInputRef = useRef<HTMLInputElement>(null);
  const enhancement = 0;
  const [status, setStatus] = useState("");
  const [notice, setNotice] = useState("");
  const [activeTab, setActiveTab] = useState<"generate" | "export">("generate");
  const { quota, quotaError, quotaLoading, refreshQuota } =
    useGenerationQuota();
  const [turnstileToken, setTurnstileToken] = useState("");
  const [turnstileReset, setTurnstileReset] = useState(0);
  const turnstileKey = import.meta.env.VITE_TURNSTILE_SITE_KEY || "";
  const [previewResult, setPreviewResult] = useState<{
    url: string;
    source: string;
    pixels: PixelCrop;
  } | null>(null);
  const source = generatedUrl ?? imageUrl;
  const pixels =
    cropResult?.source === source && loadedSource === source
      ? cropResult.pixels
      : null;
  const preview = previewResult?.url ?? null;
  const previewUpdating =
    !pixels ||
    previewResult?.source !== source ||
    previewResult?.pixels !== pixels;
  const {
    busy,
    pdfBusy,
    modal,
    setModal,
    modalPdfUrl,
    modalImageUrl,
    modalBusy,
    openPreview,
    handleDownload,
    handlePdf,
  } = usePhotoExport({
    source,
    pixels,
    background,
    format,
    enhancement,
    fileName,
    onError,
    setNotice,
  });

  useEffect(() => {
    mounted.current = true;
    const urls = ownedUrls.current;
    return () => {
      mounted.current = false;
      for (const url of urls) URL.revokeObjectURL(url);
      urls.clear();
    };
  }, []);

  // Keep both the outgoing and incoming URLs alive until the new cropper is ready.
  useEffect(() => {
    for (const url of ownedUrls.current) {
      if (url !== source && url !== previousSource) {
        URL.revokeObjectURL(url);
        ownedUrls.current.delete(url);
      }
    }
  }, [source, previousSource]);

  useEffect(() => {
    let active = true;
    loadPhoto("generated")
      .then(async (saved) => {
        if (!active || !saved || generating.current) return;
        const url = URL.createObjectURL(saved.blob);
        try {
          await preloadPortrait(url);
          if (!active || generating.current) {
            URL.revokeObjectURL(url);
            return;
          }
          ownedUrls.current.add(url);
          setPreviousSource(imageUrl);
          setGeneratedUrl(url);
          setCropResult(null);
          setNotice(
            "Your last generated portrait was restored after a page reload.",
          );
        } catch (error) {
          URL.revokeObjectURL(url);
          console.warn("Could not decode saved portrait:", error);
        }
      })
      .catch((error) =>
        console.warn("Could not restore generated portrait:", error),
      );
    return () => {
      active = false;
    };
  }, [imageUrl]);

  const updateToken = useCallback(
    (value: string) => setTurnstileToken(value),
    [],
  );
  const onCropComplete = useCallback(
    (_area: Area, croppedPixels: Area) => {
      if (croppedPixels.width > 0 && croppedPixels.height > 0) {
        setCropResult({ source, pixels: croppedPixels });
      }
    },
    [source],
  );
  const onMediaLoaded = useCallback(() => setLoadedSource(source), [source]);

  // The previous photo stays in front until the replacement has loaded AND has a valid crop.
  useEffect(() => {
    if (!previousSource || !pixels) return;
    const frame = window.requestAnimationFrame(() => setPreviousSource(null));
    return () => window.cancelAnimationFrame(frame);
  }, [previousSource, pixels]);

  const resetCrop = () => {
    setCrop({ x: 0, y: 0 });
    setZoom(1);
    setNotice("Crop reset. You can reposition the image manually.");
  };

  useEffect(() => {
    if (!pixels) return;
    let disposed = false;
    exportPhoto(source, pixels, background, "png", enhancement)
      .then(async (blob) => {
        if (disposed) return;
        const url = URL.createObjectURL(blob);
        try {
          await preloadPortrait(url);
          if (disposed) URL.revokeObjectURL(url);
          else setPreviewResult({ url, source, pixels });
        } catch {
          URL.revokeObjectURL(url);
        }
      })
      .catch((error) =>
        console.warn("Could not update export preview:", error),
      );
    return () => {
      disposed = true;
    };
  }, [source, pixels, background, enhancement]);

  // Revoke the old thumbnail only after React has committed its replacement.
  useEffect(
    () => () => {
      if (preview) URL.revokeObjectURL(preview);
    },
    [preview],
  );

  async function handleCloudflareGenerate() {
    if (generating.current || previousSource) return;
    generating.current = true;
    try {
      setCloudBusy(true);
      setStatus("Checking the uploaded photo…");
      setNotice("");
      onError("");

      // Require at least one visible face in the uploaded image before running any AI generation.
      // This avoids wasting quota on logos, objects, or photos where no person is present.
      let detectedFace;
      try {
        detectedFace = await detectPrimaryFace(imageUrl);
      } catch (browserError) {
        console.warn(
          "Browser face verification unavailable. Trying CPU verification on Python backend:",
          browserError,
        );
        setStatus("Checking the face with the Python backend…");
        try {
          detectedFace = await verifyFaceInPython(imageUrl);
        } catch (serverError) {
          const detail =
            serverError instanceof Error
              ? serverError.message
              : String(serverError);
          throw new Error(
            `Face verification was unavailable in this browser and on the Python backend. ${detail} No AI generation was used.`,
          );
        }
      }
      if (!detectedFace) {
        throw new Error(
          "No face detected. Please use a clear, front-facing photo with good lighting and no objects covering the face. AI generation was not started.",
        );
      }

      setStatus("Preparing your photo with Python…");

      // The Cloudflare client detects the face internally and frames the reference.
      // The preview crop stays editable for exports, without a separate Align button.
      let preparationBlob: Blob | null = null;
      let usedPython = false;
      try {
        preparationBlob = await enhancePhotoInPython(imageUrl, 0.6);
        usedPython = true;
      } catch (error) {
        console.warn(
          "Python enhancement unavailable before Cloudflare generation:",
          error,
        );
      }

      setStatus(
        usedPython
          ? "Python enhancement done. Sending to Cloudflare…"
          : "Sending your photo to Cloudflare…",
      );
      const blob = await generateStudioPhoto(
        preparationBlob ?? imageUrl,
        studioModel,
        turnstileToken,
        outfit,
        detectedFace,
      );
      if (!mounted.current) return;
      setStatus("Preparing your generated portrait…");
      const url = URL.createObjectURL(blob);
      try {
        await preloadPortrait(url);
      } catch (error) {
        URL.revokeObjectURL(url);
        throw error;
      }
      if (!mounted.current) {
        URL.revokeObjectURL(url);
        return;
      }
      ownedUrls.current.add(url);
      setPreviousSource(source);
      setLoadedSource(null);
      setGeneratedUrl(url);
      setBackground("white");
      void savePhoto("generated", blob, "idframe-generated.png").catch(
        (error) => console.warn("Generated photo could not be saved:", error),
      );
      setCropResult(null);
      setCrop({ x: 0, y: 0 });
      setZoom(1);
      setActiveTab("export");
      setNotice(
        `${usedPython ? "Python enhancement + " : ""}${outfit === "female" ? "Women’s blazer" : "Men’s suit"} via ${studioModel === "dev" ? "FLUX.2 Dev" : "FLUX.2 Klein 4B"} finished your portrait. Compare the face with your original before downloading; generated results may change facial features.`,
      );
    } catch (error) {
      if (mounted.current)
        onError(
          error instanceof Error ? error.message : "AI generation failed.",
        );
    } finally {
      generating.current = false;
      if (mounted.current) {
        setCloudBusy(false);
        setStatus("");
        setTurnstileToken("");
        setTurnstileReset((v) => v + 1);
        refreshQuota();
      }
    }
  }

  const restoreOriginal = () => {
    if (generating.current || previousSource || !generatedUrl) return;
    setPreviousSource(source);
    setLoadedSource(null);
    setGeneratedUrl(null);
    setCropResult(null);
    setCrop({ x: 0, y: 0 });
    setZoom(1);
    setBackground("white");
    void clearGenerated().catch(console.warn);
    setNotice("Original photo restored.");
  };
  return {
    crop,
    setCrop,
    zoom,
    setZoom,
    outfit,
    setOutfit,
    format,
    setFormat,
    pixels,
    busy,
    cloudBusy,
    studioModel,
    setStudioModel,
    generatedUrl,
    newPhotoInputRef,
    status,
    notice,
    activeTab,
    setActiveTab,
    quota,
    quotaError,
    quotaLoading,
    turnstileToken,
    turnstileReset,
    pdfBusy,
    modal,
    setModal,
    modalPdfUrl,
    modalImageUrl,
    modalBusy,
    turnstileKey,
    preview,
    previewUpdating,
    source,
    previousSource,
    onMediaLoaded,
    updateToken,
    refreshQuota,
    onCropComplete,
    resetCrop,
    openPreview,
    handleCloudflareGenerate,
    handleDownload,
    handlePdf,
    restoreOriginal,
  };
}
