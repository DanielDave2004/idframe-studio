import { useRef, useState, type ChangeEvent, type DragEvent } from "react";
import { validateImage } from "../lib/imageProcessing";

export function usePhotoUpload(
  onUpload: (file: File) => void,
  onError: (message: string) => void,
) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);

  const acceptFile = (file?: File) => {
    if (!file) return;
    const error = validateImage(file);
    if (error) return onError(error);
    onError("");
    onUpload(file);
  };

  const onChange = (event: ChangeEvent<HTMLInputElement>) => {
    acceptFile(event.target.files?.[0]);
    event.target.value = "";
  };

  const onDrop = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    setDragging(false);
    acceptFile(event.dataTransfer.files[0]);
  };

  return { inputRef, dragging, setDragging, onChange, onDrop };
}
