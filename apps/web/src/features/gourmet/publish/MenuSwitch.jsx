import React from "react";
import Button from "../../../ui/Button";
import { samePlace, normalize } from "../venue";

export function previousMenu(items, source, name) {
  return samePlace(items, source).find(
    (m) => !m.sample && normalize(m.name) === normalize(name),
  );
}

export default function MenuSwitch({
  items,
  source,
  edit,
  other,
  form,
  change,
  disabled,
}) {
  const menus = samePlace(items, source);
  const previous = previousMenu(items, source, form.name);
  return (
    <>
      {!source.sample && (
        <div className="ge-options" role="group" aria-label="재방문 메뉴 선택">
          <Button
            aria-pressed={!other}
            disabled={disabled}
            onClick={() => other && edit(source, true)}
          >
            같은 메뉴
          </Button>
          <Button
            aria-pressed={other}
            disabled={disabled}
            onClick={() => !other && edit(source, "other")}
          >
            다른 메뉴
          </Button>
        </div>
      )}
      {other && (
        <>
          <label>
            이번에 먹은 메뉴
            <input
              name="dish"
              aria-label="먹은 메뉴"
              autoComplete="off"
              value={form.name}
              maxLength={80}
              required
              onChange={(e) => change({ name: e.target.value })}
              placeholder="새로 먹은 메뉴 이름"
            />
          </label>
          <div className="rv-choices">
            {[...new Set(menus.map((m) => m.name))]
              .filter((name) => name !== source.name)
              .map((name) => (
                <Button key={name} onClick={() => change({ name })}>
                  {name}
                </Button>
              ))}
          </div>
          {previous ? (
            <Button
              className="rh-again"
              disabled={disabled}
              onClick={() => edit(previous, true)}
            >
              {previous.name} 재방문 기록 이어 쓰기
            </Button>
          ) : (
            <p>새 메뉴의 가격과 평가는 따로 기록해요.</p>
          )}
        </>
      )}
    </>
  );
}
