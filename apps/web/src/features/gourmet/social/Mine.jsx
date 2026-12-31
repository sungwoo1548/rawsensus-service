import React from "react";
import { ChevronRight, MapPin, PenLine, Trash2 } from "lucide-react";
import { samePlace, venues } from "../venue";
import { valueLabel } from "../history/value";
import Timeline from "../history/Timeline";
import { VenueHistory } from "../history/VenueHistory";
import { personalVisits } from "../history/venueVisits";
import BookmarkButton from "../../../ui/BookmarkButton";
import Button from "../../../ui/Button";
import { DishRow } from "./Parts";
import "./mine.css";

function VenueHeading({ place, menus, records }) {
  const visits = personalVisits(menus, records);
  return (
    <>
      <div className="gs-line">
        <strong>{place.place}</strong>
        <small>
          총 {visits.length}회 방문 · 메뉴 {menus.length}개
        </small>
      </div>
      {visits.length > 1 && (
        <VenueHistory visits={visits} place={place.place} />
      )}
    </>
  );
}

function Notes({ notes, tried, records, openDish, edit, remove }) {
  return (
    <section>
      <div className="gs-line">
        <h3>메뉴별 시식 노트 {notes.length}</h3>
        <Button className="gs-link" onClick={() => edit()}>
          <PenLine size={14} /> 노트 쓰기
        </Button>
      </div>
      {!notes.length && (
        <p className="gs-muted">기억하고 싶은 식당과 메뉴를 적어 보세요.</p>
      )}
      {venues(notes).map((place) => {
        const group = samePlace(notes, place);
        return (
          <section className="rn-venue" key={place.id}>
            <VenueHeading
              place={place}
              menus={[...group, ...samePlace(tried, place)]}
              records={records}
            />
            {group.map((m) => (
              <div key={m.id} className="rh-mine">
                <DishRow
                  caption={m.vibe || ""}
                  item={m}
                  onClick={() => openDish(m.id)}
                  action={
                    <div className="gs-tools">
                      <Button
                        aria-label={m.name + " 수정"}
                        onClick={() => edit(m)}
                      >
                        <PenLine size={16} />
                      </Button>
                      <Button
                        aria-label={m.name + " 삭제"}
                        onClick={() => remove(m.noteId)}
                      >
                        <Trash2 size={16} />
                      </Button>
                    </div>
                  }
                >
                  {m.visits}회차 · {m.private ? "나만 보기" : "공개 미리보기"}
                  {valueLabel(m) && " · " + valueLabel(m)}
                  {m.sponsored && " · 후원"}
                  {m.tip && " · " + m.tip}
                </DishRow>
                <Timeline
                  item={m}
                  history={m.history}
                  edit={edit}
                  remove={remove}
                />
                <Button className="rh-again" onClick={() => edit(m, true)}>
                  재방문 기록하기
                </Button>
              </div>
            ))}
          </section>
        );
      })}
    </section>
  );
}

export default function Mine({
  items,
  records,
  saved,
  go,
  visit,
  openDish,
  edit,
  remove,
  toggleSave,
  myMap,
}) {
  const byId = new Map(items.map((m) => [m.id, m]));
  const bookmarks = saved.map((id) => byId.get(id)).filter(Boolean);
  const tried = items
    .filter((m) => records[m.id])
    .sort((a, b) => records[b.id].time - records[a.id].time);
  const notes = items.filter((m) => m.author === "나");
  return (
    <section className="gs-screen gs-mine">
      <div className="gs-line">
        <h2>방문한 매장 {venues([...tried, ...notes]).length}곳</h2>
        {!!(tried.length || notes.length || bookmarks.length) && (
          <Button className="gs-link" onClick={() => myMap()}>
            <MapPin size={15} /> 지도 보기
          </Button>
        )}
      </div>
      <Notes {...{ notes, tried, records, openDish, edit, remove }} />
      <section>
        <div className="gs-line">
          <h3>간단 평가 {tried.length}</h3>
          <Button className="gs-link" onClick={() => go("compare")}>
            메뉴 비교 <ChevronRight size={15} />
          </Button>
        </div>
        {!tried.length && (
          <p className="gs-muted">
            메뉴에서 ‘먹어봤어요’를 누르면 내 평가가 쌓여요.
          </p>
        )}
        {venues(tried).map((place) => {
          const menus = samePlace(tried, place);
          return (
            <section key={place.id} className="rn-venue">
              {!samePlace(notes, place).length && (
                <VenueHeading {...{ place, menus, records }} />
              )}
              {menus.map((m) => (
                <DishRow key={m.id} item={m} onClick={() => visit(m)}>
                  {!!records[m.id].past?.length &&
                    records[m.id].past.length + 1 + "회 방문 · "}
                  {m.axis} · {m.answer[records[m.id].sense]}
                  {valueLabel(records[m.id]) &&
                    " · " + valueLabel(records[m.id])}
                  {" / " + (records[m.id].note || "평가 보기")}
                </DishRow>
              ))}
            </section>
          );
        })}
      </section>
      <section>
        <h3>저장한 메뉴 {bookmarks.length}</h3>
        {!bookmarks.length && (
          <p className="gs-muted">메뉴 사진의 책갈피를 눌러 모아 보세요.</p>
        )}
        {bookmarks.map((m) => (
          <DishRow
            key={m.id}
            item={m}
            onClick={() => openDish(m.id)}
            action={
              <BookmarkButton
                className="gs-bookmark"
                label={m.name}
                saved
                onToggle={() => toggleSave(m.id)}
              />
            }
          >
            {records[m.id] ? "✓ 먹어봄" : m.texture || m.type || "메뉴 보기"}
          </DishRow>
        ))}
      </section>
    </section>
  );
}
