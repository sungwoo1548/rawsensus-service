import React, { useEffect, useState } from "react";
import {
  Check,
  ChevronRight,
  Link2,
  LockKeyhole,
  Pencil,
  Unlink,
} from "lucide-react";
import { mapLink, mapNames } from "../../../shared/mapLinks";
import Button from "../../ui/Button";
import PlaceCard from "./PlaceCard";
import "./map-import.css";

function Connection({ map, form, change, children }) {
  const info = form.mapInfo;
  const [mode, setMode] = useState(form.place.trim() ? "" : "name");
  const edit = !!mode;
  const link = mapLink(info.url);
  useEffect(() => {
    if (edit) map.input.ref.current?.focus();
  }, [edit]);
  function finish() {
    if (!form.place.trim()) return map.input.ref.current?.focus();
    setMode("");
  }

  return (
    <>
      {edit ? (
        <div className="write-fields place-correction">
          {children}
          {mode === "details" && (
            <label>
              주소
              <input
                maxLength={160}
                name="address"
                placeholder="식당 주소 (선택)"
                value={info.address}
                autoComplete="off"
                enterKeyHint="done"
                onKeyDown={(e) => {
                  if (e.key !== "Enter" || e.nativeEvent.isComposing) return;
                  e.preventDefault();
                  finish();
                }}
                onChange={(e) =>
                  change({ mapInfo: { ...info, address: e.target.value } })
                }
              />
            </label>
          )}
        </div>
      ) : (
        <PlaceCard form={form} image={map.image} />
      )}
      <div className="map-controls">
        {edit && link ? (
          <a
            className="meal-location"
            href={link.url}
            target="_blank"
            rel="noopener noreferrer"
          >
            <Link2 size={14} />
            {mapNames[link.provider]}
          </a>
        ) : (
          <span>
            <LockKeyhole size={13} /> 주소·링크 비공개
          </span>
        )}
        <Button
          aria-label={edit ? "식당 정보 수정 완료" : "식당 정보 수정"}
          onClick={() => (edit ? finish() : setMode("details"))}
        >
          {edit ? (
            <>
              <Check size={14} />
              완료
            </>
          ) : (
            <>
              <Pencil size={14} />
              수정
            </>
          )}
        </Button>
        <Button
          aria-label="지도 연결 해제"
          onClick={() => {
            map.cancel();
            change({ mapInfo: null, mapImage: undefined });
          }}
        >
          <Unlink size={14} />
          연결 해제
        </Button>
      </div>
    </>
  );
}

export default function MapImport({ map, form, change, children }) {
  return (
    <div className="map-import">
      {map.pending ? (
        <div className="map-wait">
          <span role="status">식당 정보 확인 중…</span>
          <Button onClick={map.cancel}>취소</Button>
        </div>
      ) : form.mapInfo ? (
        <Connection key={form.mapInfo.url} {...{ map, form, change }}>
          {children}
        </Connection>
      ) : (
        <Button
          className="paste-map"
          aria-label="지도 링크 붙여넣기"
          onClick={map.paste}
        >
          <Link2 size={21} />
          <span>
            지도 링크 붙여넣기
            <small>네이버 지도 · 카카오맵 · Google 지도</small>
          </span>
          <ChevronRight size={18} />
        </Button>
      )}
      {map.message && <p role="status">{map.message}</p>}
    </div>
  );
}
