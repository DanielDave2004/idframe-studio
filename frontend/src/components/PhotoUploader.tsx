import { usePhotoUpload } from "../hooks/usePhotoUpload";
import { ArrowUpRight, ImagePlus, UploadCloud } from "lucide-react";

type Props = {
  onUpload: (file: File) => void;
  onError: (message: string) => void;
};

export default function PhotoUploader({ onUpload, onError }: Props) {
  const { inputRef, dragging, setDragging, onChange, onDrop } = usePhotoUpload(
    onUpload,
    onError,
  );

  return (
    <div className="upload-layout">
      <div className="upload-panel">
        <div
          className={`drop-zone ${dragging ? "is-dragging" : ""}`}
          onDragOver={(event) => {
            event.preventDefault();
            setDragging(true);
          }}
          onDragLeave={(event) => {
            event.preventDefault();
            setDragging(false);
          }}
          onDrop={onDrop}
        >
          <div className="drop-illustration">
            <div className="photo-stack">
              <ImagePlus size={32} strokeWidth={1.5} />
            </div>
            <span className="photo-sparkle">✳</span>
          </div>
          <h2>Start with a Photo</h2>
          <p>Drag and drop your image here, or browse files</p>
          <button
            type="button"
            className="primary-button"
            onClick={() => inputRef.current?.click()}
          >
            <UploadCloud size={18} /> Choose Photo <ArrowUpRight size={16} />
          </button>
          <small>JPG, PNG, WebP · Up to 12 MB</small>
          <input
            ref={inputRef}
            type="file"
            className="visually-hidden"
            accept="image/jpeg,image/png,image/webp"
            onChange={onChange}
            aria-label="Choose a photo to upload"
          />
        </div>
      </div>
    </div>
  );
}
