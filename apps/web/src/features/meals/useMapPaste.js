import { validPoint } from "../../../shared/mapPoint";
import { useRef, useState, useEffect } from "react";
import { parseShare, resolveShare, mapPreview } from "./mapPaste";
import { mapLink } from "../../../shared/mapLinks";

const manual =
  "식당 칸에 지도 앱에서 복사한 링크나 공유 문구를 붙여넣어 주세요.";
const unsupported =
  "네이버 지도, 카카오맵, Google 지도의 장소 링크 한 개를 붙여넣어 주세요.";

// Shared text works immediately. A slow or missing image never blocks saving.
function usePlacePreview(url, initial) {
  const [photo, setPhoto] = useState(null);
  useEffect(() => {
    const link = mapLink(url);
    if (initial !== undefined || !link || link.name) return;
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 6000);
    mapPreview(link, controller.signal)
      .then(({ image, data }) => {
        if (!controller.signal.aborted)
          setPhoto({ url, image, point: data.point });
      })
      .catch(() => {})
      .finally(() => clearTimeout(timer));
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [url, initial]);
  const current = photo?.url === url ? photo : null;
  return {
    image: initial ?? current?.image ?? "",
    point: validPoint(current?.point) ? current.point : null,
  };
}

export default function useMapPaste(form, change, meals) {
  const active = useRef(null);
  const [message, inform] = useState("");
  const [pending, wait] = useState(false);
  const field = useRef(null);
  useEffect(() => () => active.current?.abort(), []);

  function cancel() {
    active.current?.abort();
    active.current = null;
    wait(false);
    inform("");
  }

  async function importPlace(text) {
    cancel();
    const controller = new AbortController();
    active.current = controller;
    const { signal } = controller;
    wait(true);
    let timer;
    try {
      if (text === undefined) {
        try {
          text = await navigator.clipboard.readText();
        } catch {
          if (!signal.aborted) {
            inform(manual);
            field.current?.focus();
          }
          return;
        }
      }
      if (signal.aborted) return;
      const link = parseShare(text);
      if (!link) {
        inform(unsupported);
        return;
      }
      timer = setTimeout(() => controller.abort(), 6500);
      const next = await resolveShare(link, meals, signal);
      if (signal.aborted) return;
      if (!next.place && form.place.trim()) {
        inform(
          "상호를 확인하지 못해 기존 식당 정보를 유지했어요. 상호가 포함된 공유 문구를 붙여넣어 주세요.",
        );
        return;
      }
      change(next);
      if (!next.place) {
        inform("링크를 연결했어요. 식당 이름은 직접 입력해 주세요.");
        field.current?.focus();
      }
    } catch {
      if (active.current === controller)
        inform(
          "장소를 확인하지 못했어요. 상호와 주소가 담긴 공유 문구를 붙여넣거나 직접 입력해 주세요.",
        );
    } finally {
      clearTimeout(timer);
      if (active.current === controller) {
        active.current = null;
        wait(false);
      }
    }
  }

  const input = {
    ref: field,
    onPaste(event) {
      const text = event.clipboardData.getData("text/plain");
      if (!/https?:\/\//i.test(text)) return;
      event.preventDefault();
      importPlace(text);
    },
    onChange(event) {
      const place = event.target.value;
      if (/https?:\/\//i.test(place)) return importPlace(place);
      cancel();
      change({ place });
    },
  };
  return {
    input,
    ...usePlacePreview(form.mapInfo?.url, form.mapImage),
    pending,
    message,
    cancel,
    paste: () => importPlace(undefined),
  };
}
