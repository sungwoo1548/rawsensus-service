import { useAccount } from "../sync/AccountContext";
import { loadPhoto, photoId } from "../sync/api";
import Button from "../../ui/Button";
import React, { useEffect, useState, useRef } from "react";
import { set, del } from "idb-keyval";
import { LockKeyhole } from "lucide-react";
import { axes } from "../guide/catalog";
import MealFields from "./MealFields";
import RatingFields from "./RatingFields";

// Some phones preview the site over local HTTP, where randomUUID is unavailable.
const localRecordId = () =>
  crypto.randomUUID?.() ??
  "local-" + crypto.getRandomValues(new Uint32Array(4)).join("-");

const draftId = (m) => m?.id || "new";
const clean = (m) => ({
  base: m?.time ? m : null,
  place: m?.place || m?.name || "",
  dish: m?.dish || "",
  note: m?.note || "",
  scores: m?.scores || [],
  likes: m?.likes || false,
});
export default function Composer({ preset, drafts, meals, onSave, lock }) {
  const { user, cloud } = useAccount();
  const editing = !!preset?.time;
  const key = draftId(preset);
  const resumed = useRef(drafts.current.has(key));
  const [form, setForm] = useState(
    () => drafts.current.get(key) || clean(preset),
  );
  const [photo, setPhoto] = useState("");
  const [loading, load] = useState(!!preset?.photoKey);
  const [busy, process] = useState(false);
  const [saving, wait] = useState(false);
  const [error, warn] = useState("");
  const [scoreOpen, expand] = useState(editing);
  const [failed, fail] = useState(false);
  const details = useRef(null);
  useEffect(() => {
    if (!preset?.focusRating || loading) return;
    const id = requestAnimationFrame(() => {
      if (details.current)
        details.current.parentElement.scrollTop =
          details.current.offsetTop - 10;
    });
    return () => cancelAnimationFrame(id);
  }, [loading, preset]);
  const change = (patch) => {
    const next = { ...form, ...patch };
    setForm(next);
    drafts.current.set(key, next);
    warn("");
  };
  useEffect(() => {
    let active = true;
    if (preset?.photoKey)
      loadPhoto(user, preset, !cloud?.["meal:" + preset.id]?.version)
        .then((src) => {
          if (!src) throw Error();
          if (active) setPhoto(src);
        })
        .catch(() => {
          if (active) fail(true);
        })
        .finally(() => {
          if (active) load(false);
        });
    return () => {
      active = false;
    };
  }, [preset]);
  const submit = async (e) => {
    e.preventDefault();
    if (busy || loading || saving) return;
    if (!form.place.trim() || !form.dish.trim()) {
      warn("식당 이름과 메뉴를 모두 입력해 주세요.");
      e.target.elements[!form.place.trim() ? "place" : "dish"].focus();
      return;
    }
    lock.current = true;
    wait(true);
    let photoKey = preset?.photoKey;
    const removeNew = () => {
      if (photoKey && photoKey !== preset?.photoKey)
        del(photoId(user, photoKey)).catch(() => {});
    };
    try {
      if (form.photo !== undefined) {
        photoKey = form.photo ? localRecordId() : null;
        if (photoKey) await set(photoId(user, photoKey), form.photo);
      }
      const meal = {
        place: form.place.trim(),
        dish: form.dish.trim(),
        note: form.note.trim(),
        likes: form.likes,
        scores: axes.map((_, i) => form.scores[i] || null),
        id: editing ? preset.id : localRecordId(),
        time: editing ? preset.time : Date.now(),
        photoKey,
      };
      if (!onSave(meal, editing, form.base)) {
        removeNew();
        warn("저장 공간을 확인한 뒤 다시 시도해 주세요.");
        return;
      }
      drafts.current.delete(key);
      if (preset?.photoKey && photoKey !== preset.photoKey)
        del(photoId(user, preset.photoKey)).catch(() => {});
    } catch {
      removeNew();
      warn("기록을 저장하지 못했어요. 브라우저의 저장 공간을 확인해 주세요.");
    } finally {
      lock.current = false;
      wait(false);
    }
  };
  const recent = [...new Set(meals.map((m) => m.place))].slice(0, 6);
  return (
    <form onSubmit={submit} noValidate className="composer">
      <div className="compose-scroll">
        {resumed.current && (
          <div className="resume">
            작성 중인 내용이 있어요.
            <Button
              type="button"
              onClick={() => {
                drafts.current.delete(key);
                resumed.current = false;
                setForm(clean(preset));
                warn("");
              }}
            >
              {editing ? "수정 취소" : "초기화"}
            </Button>
          </div>
        )}
        <MealFields
          {...{ form, change, recent, loading, photo, failed, process }}
        />
        <RatingFields {...{ form, change, details, scoreOpen, expand }} />{" "}
      </div>
      <div className="commit">
        {error ? (
          <p role="alert">{error}</p>
        ) : (
          <small>
            <LockKeyhole size={13} />
            {user
              ? "나만 보기 · 내 계정에 저장"
              : "나만 보기 · 이 브라우저에 저장"}
          </small>
        )}
        <Button
          variant="primary"
          type="submit"
          disabled={busy || saving || loading}
        >
          {saving ? "저장 중…" : editing ? "수정 저장" : "기록 저장"}
        </Button>
      </div>
    </form>
  );
}
