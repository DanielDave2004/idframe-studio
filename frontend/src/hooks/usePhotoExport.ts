import { useEffect, useState } from "react";
import type { Background, Format, PixelCrop } from "../types/photo";
import { downloadBlob, exportPhoto } from "../lib/imageProcessing";
import { createPrintSheet, downloadPrintSheet } from "../lib/printSheets";

function safeBaseName(fileName: string) {
  const base = fileName.replace(/\.[^.]+$/, "");
  return (base || "photo")
    .replace(/[^a-zA-Z0-9-_ ]+/g, "")
    .trim()
    .replace(/\s+/g, "-")
    .toLowerCase();
}

type ExportOptions = {
  source: string;
  pixels: PixelCrop | null;
  background: Background;
  format: Format;
  enhancement: number;
  fileName: string;
  onError: (message: string) => void;
  setNotice: (message: string) => void;
};

export function usePhotoExport({
  source,
  pixels,
  background,
  format,
  enhancement,
  fileName,
  onError,
  setNotice,
}: ExportOptions) {
  const [busy, setBusy] = useState(false);
  const [pdfBusy, setPdfBusy] = useState(false);
  const [modal, setModal] = useState<"image" | "pdf" | null>(null);
  const [modalPdfUrl, setModalPdfUrl] = useState<string | null>(null);
  const [modalImageUrl, setModalImageUrl] = useState<string | null>(null);
  const [modalBusy, setModalBusy] = useState(false);
  // Preview links are owned by the modal and revoked whenever the modal closes.
  useEffect(
    () => () => {
      if (modalPdfUrl) URL.revokeObjectURL(modalPdfUrl);
    },
    [modalPdfUrl],
  );
  useEffect(
    () => () => {
      if (modalImageUrl) URL.revokeObjectURL(modalImageUrl);
    },
    [modalImageUrl],
  );
  useEffect(() => {
    if (!modal) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setModal(null);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [modal]);

  async function openPreview(type: "image" | "pdf") {
    if (!pixels) {
      onError("Your image crop is not ready yet.");
      return;
    }
    try {
      setModalBusy(true);
      onError("");
      if (type === "image") {
        const blob = await exportPhoto(
          source,
          pixels,
          background,
          format,
          enhancement,
        );
        setModalImageUrl(URL.createObjectURL(blob));
      } else {
        const cropped = await exportPhoto(
          source,
          pixels,
          background,
          "png",
          enhancement,
        );
        const pdf = await createPrintSheet(cropped);
        setModalPdfUrl(URL.createObjectURL(pdf));
      }
      setModal(type);
    } catch (error) {
      onError(
        error instanceof Error
          ? error.message
          : "Could not prepare the preview.",
      );
    } finally {
      setModalBusy(false);
    }
  }

  async function handleDownload() {
    if (!pixels) return onError("Your image crop is not ready yet.");
    try {
      setBusy(true);
      onError("");
      const blob = await exportPhoto(
        source,
        pixels,
        background,
        format,
        enhancement,
      );
      const extension = format === "jpeg" ? "jpg" : "png";
      downloadBlob(
        blob,
        `idframe-studio-edited-single-photo-${safeBaseName(fileName)}.${extension}`,
      );
    } catch (error) {
      onError(
        error instanceof Error ? error.message : "Unable to export the photo.",
      );
    } finally {
      setBusy(false);
    }
  }

  async function handlePdf() {
    if (!pixels) return onError("Your crop is not ready yet.");
    try {
      setPdfBusy(true);
      onError("");
      const photo = await exportPhoto(
        source,
        pixels,
        background,
        "png",
        enhancement,
      );
      await downloadPrintSheet(photo, fileName);
      setNotice(
        "Standard short bond paper (8.5 × 11 inch) PDF created. Print at Actual size / 100%.",
      );
    } catch (error) {
      onError(
        error instanceof Error ? error.message : "Could not create the PDF.",
      );
    } finally {
      setPdfBusy(false);
    }
  }

  return {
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
  };
}
