import React, { useState } from "react";
import { Check } from "lucide-react";
import { Visibility } from "./Visibility";
import Button from "../../../ui/Button";
import useMapPaste from "../../meals/useMapPaste";
import { dishPrompts } from "../../meals/dishPrompts";
import { draft, toItem } from "./draft";
import { useDraft } from "../useDraft";
import { day, dateOf, seriesOf } from "../history/visits";
import { PickVisit, Returning, ComparisonNote, VisitDate } from "./Revisit";
import MenuSwitch, { previousMenu } from "./MenuSwitch";
import Ratings from "../history/Ratings";
import Identity from "./Identity";
import Observations from "./Observations";
import "./editor.css";

export default function Editor({
  source,
  user,
  items,
  publish,
  toast,
  records,
  drafts,
  draftKey: key,
  repeat,
  edit,
}) {
  const other = repeat === "other";
  const same = repeat === true;
  const history =
    source && !source.sample
      ? items.find((m) => m.id === seriesOf(source)).history
      : [];
  const position = other
    ? -1
    : same
      ? history.length
      : history.findIndex((m) => m.id === source?.id);
  const locked = repeat || history.length > 1 || !!source?.venue;
  const min = position > 0 ? dateOf(history[position - 1]) : undefined;
  const max =
    position >= 0 && history[position + 1]
      ? dateOf(history[position + 1])
      : day();
  const [resuming] = useState(() => drafts.has(key));
  const [form, setForm] = useDraft(drafts, key, () => ({
    ...draft(source, repeat ? null : records[source?.id], repeat),
    base: source?.version,
  }));
  const [busy, process] = useState(false);
  const [saving, wait] = useState(false);
  const [pin, setPin] = useState(false);
  const [failed, fail] = useState(false);
  const change = (patch) => {
    setForm(patch);
    fail(false);
  };
  const map = useMapPaste(
    form,
    (patch) => {
      const info = patch.mapInfo;
      if (!info && patch.place === form.place) return;
      change({
        ...patch,
        address: info?.address ?? "",
        point: info?.point ?? null,
        mapInfo: info,
        mapImage: patch.mapImage,
      });
    },
    items,
  );
  const point = form.point || map.point;
  const editing = source && !source.sample && !repeat;
  const disabled = saving || busy || map.pending || pin;
  async function submit(event) {
    event.preventDefault();
    if (disabled) return;
    if (same && history.at(-1).id !== source.id) {
      toast("새 방문 기록이 있어요. 내 기록에서 최근 방문을 열어 주세요.");
      return;
    }
    if (other && previousMenu(items, source, form.name)) {
      toast("기록이 있는 메뉴예요. 재방문 기록 이어 쓰기를 눌러 주세요.");
      return;
    }
    if (!form.place.trim() || !form.name.trim()) {
      toast("식당 이름과 메뉴를 입력해 주세요.");
      event.currentTarget.elements[
        form.place.trim() ? "dish" : "place"
      ].focus();
      return;
    }
    if (!form.date || form.date > max || (min && form.date < min)) {
      toast("방문 순서에 맞는 날짜를 선택해 주세요.");
      return;
    }
    wait(true);
    try {
      if (!(await publish(toItem(form, source, point, repeat), form.base)))
        fail(true);
    } catch {
      fail(true);
    } finally {
      wait(false);
    }
  }
  return (
    <form className="ge-editor" onSubmit={submit} noValidate>
      <fieldset disabled={saving}>
        {resuming && <p role="status">작성 중이던 시식 기록을 불러왔어요.</p>}
        {!source && <PickVisit {...{ items, form, edit, disabled }} />}
        {repeat && (
          <MenuSwitch
            {...{ items, source, edit, other, form, change, disabled }}
          />
        )}
        {locked ? (
          <Returning
            {...{ form, change, source, process, other }}
            repeat={same}
          />
        ) : (
          <Identity
            {...{ form, items, change, map, point, pin, setPin, process }}
          />
        )}
        <VisitDate {...{ form, change, min, max }} />
        <Ratings form={form} change={change} compare={position > 0} />
        {same && <ComparisonNote {...{ form, change }} />}
        <label className="ge-tip">
          <span className="ge-row">
            첫입과 주문 팁 <small>{form.tip.length} / 140</small>
          </span>
          <textarea
            aria-label="첫입과 주문 팁"
            placeholder={dishPrompts(form.name).signature}
            maxLength={140}
            value={form.tip}
            onChange={(e) => change({ tip: e.target.value })}
          />
        </label>
        <Observations form={form} change={change} repeat={same} />
        <label className="ge-sponsor">
          <input
            type="checkbox"
            checked={form.sponsored}
            onChange={(e) => change({ sponsored: e.target.checked })}
          />
          후원이나 미션으로 작성한 기록이에요
        </label>
        {form.sponsored && <p>후원·미션 기록은 맛 비교 집계에서 제외해요.</p>}
        <Visibility {...{ user, form, change }} />
        {failed && <p role="alert">저장 공간이나 사진을 확인해 주세요.</p>}
      </fieldset>
      <div className="ge-commit">
        <Button
          variant="primary"
          className="ge-save"
          type="submit"
          disabled={disabled}
        >
          <Check size={18} />
          {saving
            ? "저장 중…"
            : repeat
              ? "재방문 기록 저장"
              : editing
                ? "수정 내용 저장"
                : "시식 기록 저장"}
        </Button>
      </div>
    </form>
  );
}
