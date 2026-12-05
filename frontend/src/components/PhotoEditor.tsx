import Cropper from "react-easy-crop";
import {
  ArrowRight,
  Check,
  Download,
  Eye,
  ImageIcon,
  LoaderCircle,
  Minus,
  Plus,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  Upload,
  Undo2,
  X,
} from "lucide-react";
import type { Format } from "../types/photo";
import { validateImage } from "../lib/imageProcessing";
import type { StudioModel } from "../lib/cloudflarePhoto";
import Turnstile from "./Turnstile";
import { usePhotoEditor } from "../hooks/usePhotoEditor";

type Props = {
  imageUrl: string;
  fileName: string;
  onNewPhoto: (file: File) => void;
  onError: (message: string) => void;
};
export default function PhotoEditor({
  imageUrl,
  fileName,
  onNewPhoto,
  onError,
}: Props) {
  const {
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
  } = usePhotoEditor({ imageUrl, fileName, onError });

  return (
    <div className="editor-page studio-app">
      <div className="editor-heading studio-toolbar">
        <div>
          <div className="eyebrow">
            <span className="eyebrow-dot" /> IDFRAME / WORKSPACE
          </div>
          <h1>Professional Photo Studio</h1>
          <p>
            Generate, refine, and print your portrait, all in one workspace.
          </p>
        </div>
        <div className="new-photo-picker">
          <button
            className="outline-button change-button"
            type="button"
            onClick={() => newPhotoInputRef.current?.click()}
          >
            <Upload size={16} /> New Photo
          </button>
          <input
            ref={newPhotoInputRef}
            type="file"
            className="visually-hidden"
            accept="image/jpeg,image/png,image/webp"
            aria-label="Choose a new photo"
            onChange={(event) => {
              const file = event.currentTarget.files?.[0];
              event.currentTarget.value = "";
              if (!file) return; // Cancel keeps the current portrait and stays in Studio.
              const error = validateImage(file);
              if (error) {
                onError(error);
                return;
              }
              onNewPhoto(file);
            }}
          />
        </div>
      </div>
      <div className="studio-layout">
        <section className="studio-canvas card" aria-label="Photo editor">
          <div className="card-heading studio-canvas-head">
            <div>
              <h2>Canvas</h2>
              <span className="subtle">
                Drag to reposition · scroll or drag the zoom slider
              </span>
            </div>
            <span className="pill">
              <span className="status-dot" /> Live Preview
            </span>
          </div>
          <div
            className="crop-stage studio-crop-stage"
            aria-busy={cloudBusy || !!previousSource}
          >
            <Cropper
              key={source}
              image={source}
              crop={crop}
              zoom={zoom}
              aspect={1}
              onCropChange={setCrop}
              onCropComplete={onCropComplete}
              onMediaLoaded={onMediaLoaded}
              onZoomChange={setZoom}
              showGrid
              objectFit="contain"
            />
            {previousSource && (
              <div className="portrait-handoff" aria-hidden="true">
                <img src={previousSource} alt="" />
              </div>
            )}
            {(cloudBusy || previousSource) && (
              <div
                className="portrait-scan-overlay"
                role="status"
                aria-label="Generating your professional portrait"
              >
                <div className="portrait-scan-line" />
                <span className="portrait-scan-text">
                  <Sparkles size={15} />{" "}
                  {previousSource ? "PREPARING PREVIEW" : "GENERATING PORTRAIT"}
                </span>
              </div>
            )}
          </div>
          <div className="studio-canvas-bottom">
            <div className="zoom-control">
              <div className="field-head">
                <span>Zoom</span>
                <span className="mono-value">{Math.round(zoom * 100)}%</span>
              </div>
              <div className="zoom-row">
                <button
                  className="icon-button"
                  onClick={() =>
                    setZoom((v) => Math.max(1, +(v - 0.1).toFixed(2)))
                  }
                  aria-label="Zoom out"
                >
                  <Minus size={16} />
                </button>
                <input
                  type="range"
                  aria-label="Zoom"
                  min="1"
                  max="3"
                  step="0.01"
                  value={zoom}
                  onChange={(e) => setZoom(Number(e.target.value))}
                />
                <button
                  className="icon-button"
                  onClick={() =>
                    setZoom((v) => Math.min(3, +(v + 0.1).toFixed(2)))
                  }
                  aria-label="Zoom in"
                >
                  <Plus size={16} />
                </button>
              </div>
            </div>
            <div className="studio-small-preview">
              <div className="mini-label">
                EXPORT PREVIEW · 600 × 600
                {previewUpdating && preview && (
                  <span className="preview-updating">Updating…</span>
                )}
              </div>
              <div className="mini-preview">
                {preview ? (
                  <img src={preview} alt="Current photo export preview" />
                ) : (
                  <span>Preparing…</span>
                )}
              </div>
            </div>
          </div>
          <div className="studio-canvas-footer">
            <span>
              <ImageIcon size={14} /> {fileName}
            </span>
            <button className="text-button" type="button" onClick={resetCrop}>
              <RotateCcw size={15} /> Reset Crop
            </button>
          </div>
        </section>
        <aside className="studio-sidebar card" aria-label="Studio controls">
          <div
            className="studio-tabs"
            role="tablist"
            aria-label="Editor options"
          >
            <button
              role="tab"
              type="button"
              aria-selected={activeTab === "generate"}
              className={activeTab === "generate" ? "active" : ""}
              onClick={() => setActiveTab("generate")}
            >
              <Sparkles size={15} /> Generate
            </button>
            <button
              role="tab"
              type="button"
              aria-selected={activeTab === "export"}
              className={activeTab === "export" ? "active" : ""}
              onClick={() => setActiveTab("export")}
            >
              <Download size={15} /> Export
            </button>
          </div>
          <div className="studio-sidebar-scroll">
            <div
              className="studio-tab-content"
              role="tabpanel"
              hidden={activeTab !== "generate"}
            >
              <div className="studio-panel-title">
                <h2>Formal Portrait Generation</h2>
                <p>
                  One click runs Python enhancement first, then Cloudflare
                  generates your chosen formal outfit in a front-facing studio
                  portrait.
                </p>
              </div>
              <div className="studio-quota" role="status">
                <ShieldCheck size={17} />
                <span>
                  {quota
                    ? `${quota.remaining} generation${quota.remaining === 1 ? "" : "s"} left today (max ${quota.dailyLimit} per visitor)`
                    : quotaLoading
                      ? "Daily usage: checking…"
                      : quotaError
                        ? `Daily usage unavailable: ${quotaError}`
                        : "Daily usage not loaded"}
                </span>
                <button
                  type="button"
                  className="text-button"
                  onClick={refreshQuota}
                  disabled={quotaLoading}
                  aria-label="Refresh daily usage"
                  title="Refresh daily usage"
                >
                  <RotateCcw
                    size={15}
                    className={quotaLoading ? "spinning" : ""}
                  />
                </button>
              </div>
              <label>Formal Outfit</label>
              <div
                className="outfit-choice-grid"
                role="group"
                aria-label="Formal outfit selection"
              >
                <button
                  type="button"
                  className={`outfit-choice outfit-image-choice ${outfit === "male" ? "selected" : ""}`}
                  aria-pressed={outfit === "male"}
                  aria-label="Select male suit and tie"
                  disabled={cloudBusy}
                  onClick={() => setOutfit("male")}
                >
                  <img
                    src="/male-suit.webp"
                    alt="Headless black suit, white shirt and black tie"
                    loading="lazy"
                  />
                  <span className="outfit-image-label">
                    {outfit === "male" && <Check size={15} />} Male Suit
                  </span>
                </button>
                <button
                  type="button"
                  className={`outfit-choice outfit-image-choice ${outfit === "female" ? "selected" : ""}`}
                  aria-pressed={outfit === "female"}
                  aria-label="Select female blazer"
                  disabled={cloudBusy}
                  onClick={() => setOutfit("female")}
                >
                  <img
                    src="/female-suit.webp"
                    alt="Headless black blazer with white collared blouse"
                    loading="lazy"
                  />
                  <span className="outfit-image-label">
                    {outfit === "female" && <Check size={15} />} Female Blazer
                  </span>
                </button>
              </div>
              <label htmlFor="studio-model">AI Model</label>
              <select
                id="studio-model"
                value={studioModel}
                onChange={(e) => setStudioModel(e.target.value as StudioModel)}
                disabled={cloudBusy}
              >
                <option value="klein">FLUX.2 Klein 4B · Economical</option>
                <option value="dev">
                  FLUX.2 Dev · Higher Detail, Heavier Quota
                </option>
              </select>
              <div className="studio-quality">
                <strong>Combined Workflow</strong>
                <span>Step 1 · Python enhances the uploaded photo</span>
                <span>Step 2 · Cloudflare generates the selected outfit</span>
                <span>Step 3 · Crop, zoom and export</span>
              </div>
              <Turnstile
                siteKey={turnstileKey}
                onToken={updateToken}
                resetKey={turnstileReset}
              />
              <button
                className="primary-button professional-action"
                type="button"
                disabled={
                  cloudBusy ||
                  !!previousSource ||
                  quota?.remaining === 0 ||
                  (!!turnstileKey && !turnstileToken)
                }
                onClick={handleCloudflareGenerate}
              >
                {cloudBusy ? (
                  <LoaderCircle className="spinning" size={17} />
                ) : (
                  <Sparkles size={17} />
                )}{" "}
                {cloudBusy ? "Generating portrait…" : "Generate Portrait"}{" "}
                <ArrowRight size={16} />
              </button>
              {generatedUrl && (
                <button
                  className="outline-button ai-action"
                  type="button"
                  onClick={restoreOriginal}
                  disabled={cloudBusy || !!previousSource}
                >
                  <Undo2 size={16} /> Return to Original
                </button>
              )}
              <p className="help-text">
                The app sends your photo only when you generate. AI can still
                alter facial details or fail to fully straighten a pose. Always
                compare the result with the original.
              </p>
            </div>
            {activeTab === "export" && (
              <div className="studio-tab-content" role="tabpanel">
                <div className="studio-panel-title">
                  <h2>Download & Package</h2>
                  <p>
                    Export a single edited image or one branded sheet with 4
                    copies of 2×2 and 6 copies of 1×1 on the same paper.
                  </p>
                </div>
                <label htmlFor="studio-format">Single Photo Format</label>
                <select
                  id="studio-format"
                  value={format}
                  onChange={(e) => setFormat(e.target.value as Format)}
                >
                  <option value="png">PNG · 600 × 600</option>
                  <option value="jpeg">JPG · 600 × 600</option>
                </select>
                <div className="export-action-row">
                  <button
                    type="button"
                    className="outline-button export-preview-button"
                    onClick={() => void openPreview("image")}
                    disabled={!pixels || modalBusy}
                  >
                    <Eye size={16} /> View Single Image
                  </button>
                  <button
                    type="button"
                    className="primary-button"
                    onClick={handleDownload}
                    disabled={!pixels || busy}
                  >
                    {busy ? (
                      <LoaderCircle className="spinning" size={16} />
                    ) : (
                      <Download size={16} />
                    )}{" "}
                    Download Single Photo
                  </button>
                </div>
                <div className="studio-divider" />
                <div className="studio-panel-title">
                  <h2>IDFrame Studio Package PDF</h2>
                  <p>
                    One standard short bond paper (8.5 × 11 inch) page, centered
                    layout, black cutting borders, and a branded header and
                    footer.
                  </p>
                </div>
                <div className="pdf-export-row">
                  <button
                    type="button"
                    className="outline-button export-preview-button"
                    onClick={() => void openPreview("pdf")}
                    disabled={!pixels || modalBusy}
                  >
                    <Eye size={16} /> View PDF
                  </button>
                  <button
                    type="button"
                    className="primary-button package-download-button"
                    disabled={!pixels || pdfBusy}
                    onClick={handlePdf}
                  >
                    {pdfBusy ? (
                      <LoaderCircle className="spinning" size={16} />
                    ) : (
                      <Download size={16} />
                    )}
                    <strong>Download Package</strong>
                  </button>
                </div>
                <p className="help-text">
                  Standard short bond paper (US Letter 8.5 × 11 inches). Print
                  at Actual Size / 100% for accurate 2×2 and 1×1 photo
                  dimensions.
                </p>
              </div>
            )}
            {status && (
              <p className="ai-progress" role="status">
                <LoaderCircle className="spinning" size={15} /> {status}
              </p>
            )}
            {notice && (
              <p className="ai-notice" role="status">
                {notice}
              </p>
            )}
          </div>
          <div className="studio-sidebar-footer">
            <span>IDFrame Studio Package Exports</span>
          </div>
        </aside>
      </div>
      {modal && (
        <div
          className="studio-preview-backdrop"
          role="presentation"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) setModal(null);
          }}
        >
          <div
            className="studio-preview-dialog"
            role="dialog"
            aria-modal="true"
            aria-label={
              modal === "pdf" ? "PDF package preview" : "Single photo preview"
            }
          >
            <div className="studio-preview-header">
              <div>
                <strong>
                  {modal === "pdf"
                    ? "PDF Package Preview"
                    : "Single Image Preview"}
                </strong>
                <span>
                  {modal === "pdf"
                    ? "Short Bond Paper · 8.5 × 11 in"
                    : `600 × 600 · ${format.toUpperCase()}`}
                </span>
              </div>
              <button
                type="button"
                className="studio-preview-close"
                onClick={() => setModal(null)}
                aria-label="Close preview"
              >
                <X size={20} />
              </button>
            </div>
            <div className="studio-preview-content">
              {modal === "image" && modalImageUrl && (
                <img
                  src={modalImageUrl}
                  alt="Preview of the single exported portrait"
                />
              )}
              {modal === "pdf" && modalPdfUrl && (
                <iframe title="Printable photo PDF preview" src={modalPdfUrl} />
              )}
            </div>
            <div className="studio-preview-footer">
              <span>
                {modal === "pdf"
                  ? "Print at 100% / Actual Size"
                  : "This preview matches the selected export format"}
              </span>
              <button
                type="button"
                className="primary-button"
                onClick={() => {
                  setModal(null);
                  if (modal === "pdf") void handlePdf();
                  else void handleDownload();
                }}
              >
                <Download size={16} /> Download{" "}
                {modal === "pdf" ? "PDF" : "Image"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
