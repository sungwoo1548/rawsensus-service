import Button from "../../ui/Button";
import React, { useEffect, useRef, useState } from "react";
import { Camera, Images, LoaderCircle, Trash2 } from "lucide-react";
import "./meal-photo.css";

async function toMealImage(file) {
  const url = URL.createObjectURL(file);
  try {
    const image = new Image();
    image.src = url;
    await image.decode();
    const { naturalWidth: width, naturalHeight: height } = image;
    if (!width || !height) throw new Error("Empty image");

    const ratio = Math.min(1, 1280 / Math.max(width, height));
    const canvas = document.createElement("canvas");
    canvas.width = Math.max(1, Math.round(width * ratio));
    canvas.height = Math.max(1, Math.round(height * ratio));
    const context = canvas.getContext("2d");
    context.fillStyle = "#fff";
    context.fillRect(0, 0, canvas.width, canvas.height);
    context.imageSmoothingQuality = "high";
    context.drawImage(image, 0, 0, canvas.width, canvas.height);
    const data = canvas.toDataURL("image/jpeg", 0.86);
    if (!data.startsWith("data:image/jpeg;base64,"))
      throw new Error("Invalid JPEG");
    return data;
  } finally {
    URL.revokeObjectURL(url);
  }
}

export default function MealPhoto({ value, onChange, onBusy }) {
  const picker = useRef(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const pending = useRef(null);

  useEffect(
    () => () => {
      pending.current?.(false);
      pending.current = null;
    },
    [],
  );

  async function selectPhoto(event) {
    const file = event.target.files[0];
    event.target.value = "";
    if (!file || busy) return;
    if (
      file.type &&
      (!file.type.startsWith("image/") || file.type === "image/svg+xml")
    ) {
      setError("사진 파일을 선택해 주세요.");
      return;
    }
    setError("");
    pending.current = onBusy;
    setBusy(true);
    onBusy(true);
    try {
      const data = await toMealImage(file);
      if (picker.current) onChange(data);
    } catch {
      if (picker.current)
        setError(
          "사진을 읽을 수 없어요. JPG 또는 PNG 사진으로 다시 시도해 주세요.",
        );
    } finally {
      if (picker.current) {
        setBusy(false);
        pending.current = null;
        onBusy(false);
      }
    }
  }

  return (
    <div className="meal-photo">
      <input
        ref={picker}
        type="file"
        hidden
        accept="image/*"
        aria-label="식사 사진 선택"
        disabled={busy}
        onChange={selectPhoto}
      />
      <div className="meal-photo-row" aria-busy={busy}>
        {value && <img src={value} alt="선택한 식사 사진" />}
        <Button
          className="meal-photo-pick"
          type="button"
          disabled={busy}
          onClick={() => picker.current.click()}
        >
          {busy ? (
            <LoaderCircle size={19} aria-hidden="true" />
          ) : value ? (
            <Images size={18} aria-hidden="true" />
          ) : (
            <Camera size={20} aria-hidden="true" />
          )}
          {busy ? "사진 준비 중" : value ? "사진 변경" : "사진 추가"}
        </Button>
        {value && (
          <Button
            className="meal-photo-remove"
            aria-label="사진 제거"
            type="button"
            disabled={busy}
            onClick={() => {
              setError("");
              onChange("");
            }}
          >
            <Trash2 size={18} aria-hidden="true" />
          </Button>
        )}
      </div>
      {error && (
        <div className="meal-photo-error" role="alert">
          {error}
        </div>
      )}
    </div>
  );
}
