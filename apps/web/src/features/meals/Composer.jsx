import { useAccount } from "../sync/AccountContext";
import { loadPhoto, photoId } from "../sync/api";
import Button from "../../ui/Button";
import React, { useEffect, useState, useRef } from "react";
import { set, del } from "idb-keyval";
import { Heart } from "lucide-react";
import { axes } from "../guide/catalog";
import MealFields from "./MealFields";
import RatingFields from "./RatingFields";
import NoteActions from "./NoteActions";
import TastingNote from "./TastingNote";
import NotePreview from "./NotePreview";
import { localRecordId } from "./recordId";
import useMapPaste from "./useMapPaste";
import { clean, tastingFields } from "./mealDraft";

const draftId = (m) => m?.id || "new";
export default function Composer({ preset, drafts, meals, onSave, lock }) {
  const { user, cloud } = useAccount();
  const editing = !!preset?.time;
  const key = draftId(preset);
  const resumed = useRef(drafts.current.has(key));
  const [form, setForm] = useState(
    () => drafts.current.get(key) || clean(preset),
  );
  const publish = !!user && form.publish;
  const published = !!preset?.publicAuthor;
  const [preview, setPreview] = useState(false);
  const [photo, setPhoto] = useState(preset?.localOnly ? preset.img || "" : "");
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
        details.current.parentElement.scrollTop = details.current.offsetTop;
    });
    return () => cancelAnimationFrame(id);
  }, [loading, preset]);
  const change = (patch) => {
    const next = { ...(drafts.current.get(key) ?? form), ...patch };
    setForm(next);
    drafts.current.set(key, next);
    warn("");
  };
  const map = useMapPaste(form, change, meals);
  const disabled = busy || loading || saving || map.pending;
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
    if (disabled) return;
    if (publish && !published && failed && form.photo === undefined) {
      warn("공개할 사진을 확인할 수 없어요. 사진을 바꾸거나 빼 주세요.");
      return;
    }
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
        ...(form.mapInfo && {
          mapInfo: {
            ...form.mapInfo,
            address: form.mapInfo.address.trim(),
            ...(!form.mapInfo.point && map.point && { point: map.point }),
          },
        }),
        dish: form.dish.trim(),
        ...tastingFields(form.tasting),
        note: form.note.trim(),
        likes: form.likes,
        scores: axes.map((_, i) => form.scores[i] || null),
        id: editing ? preset.id : localRecordId(),
        time: editing ? preset.time : Date.now(),
        photoKey,
        ...(preset?.localOnly && {
          originalImage: !!preset.img && form.photo === undefined,
        }),
        ...(publish && { publicAuthor: form.nickname.trim() || "익명" }),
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
  const ready = !!form.place.trim() && !!form.dish.trim();
  return (
    <form onSubmit={submit} noValidate className="composer">
      <div className="compose-scroll" hidden={preview}>
        {resumed.current && (
          <div className="resume">
            작성 중인 내용이 있어요.
            <Button
              type="button"
              onClick={() => {
                map.cancel();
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
          {...{ form, change, meals, loading, photo, failed, process, map }}
        />
        <TastingNote {...{ form, change, meals, preset }} />
        <RatingFields {...{ form, change, details, scoreOpen, expand }} />
        <label className="repeat">
          <Heart size={18} fill={form.likes ? "currentColor" : "none"} /> 또
          먹고 싶어요
          <input
            role="switch"
            type="checkbox"
            checked={form.likes}
            onChange={(e) => change({ likes: e.target.checked })}
          />
        </label>
      </div>
      {preview && (
        <NotePreview
          {...{ form, publish }}
          image={form.photo ?? photo}
          sampleLabel={preset?.localOnly ? "로컬 게시물" : ""}
          mapImage={map.image}
        />
      )}
      <NoteActions
        {...{
          error,
          form,
          change,
          publish,
          published,
          editing,
          user,
          saving,
          preview,
          setPreview,
          ready,
        }}
        disabled={disabled}
      />
    </form>
  );
}
