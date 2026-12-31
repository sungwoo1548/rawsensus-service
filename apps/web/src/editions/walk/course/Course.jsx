import React, { useState } from "react";
import { ArrowDown, ArrowUp, Minus, Plus } from "lucide-react";
import Sheet from "../../../ui/Sheet";
import Button from "../../../ui/Button";
import Itinerary from "./Itinerary";
import Journal from "./Journal";
import StopEntry from "./StopEntry";
import TasteRoute from "./TasteRoute";
import "./course.css";

const id = (station) => String(station.point);

function EditCourse({ course, places, close, apply }) {
  const [list, setList] = useState(course.map(id));
  const ordered = [
    ...list,
    ...places.map(id).filter((key) => !list.includes(key)),
  ];
  const move = (i, j) => {
    const next = [...list];
    [next[i], next[j]] = [next[j], next[i]];
    setList(next);
  };
  return (
    <Sheet title="산책 코스 편집" close={close}>
      <div className="course-editor">
        {ordered.map((key, i) => {
          const selected = i < list.length;
          const place = places.find((p) => id(p) === key);
          if (!place) return null;
          return (
            <div key={key} className="course-adjust">
              <span className="course-step">{selected ? i + 1 : "–"}</span>
              <strong>{place.name}</strong>
              {selected && (
                <>
                  <Button
                    aria-label={place.name + " 위로"}
                    disabled={i === 0}
                    onClick={() => move(i, i - 1)}
                  >
                    <ArrowUp size={18} />
                  </Button>
                  <Button
                    aria-label={place.name + " 아래로"}
                    disabled={i === list.length - 1}
                    onClick={() => move(i, i + 1)}
                  >
                    <ArrowDown size={18} />
                  </Button>
                </>
              )}
              <Button
                aria-label={
                  place.name + (selected ? " 코스에서 빼기" : " 코스에 추가")
                }
                onClick={() =>
                  setList(
                    selected
                      ? list.filter((item) => item !== key)
                      : [...list, key],
                  )
                }
              >
                {selected ? <Minus size={19} /> : <Plus size={19} />}
              </Button>
            </div>
          );
        })}
        <Button
          variant="primary"
          disabled={!list.length}
          onClick={() => apply(list)}
        >
          {list.length ? list.length + "곳 코스 저장" : "한 곳 이상 골라주세요"}
        </Button>
      </div>
    </Sheet>
  );
}

export default function Course(props) {
  const { places, data, patch, screen, go, selected, pick } = props;
  const [editing, edit] = useState(false);
  // A repeat visit can change the newest post at a stop, but not its coordinates.
  const byPoint = new Map(places.map((place) => [id(place), place]));
  const existing = (data.course || [])
    .map((key) => byPoint.get(key))
    .filter(Boolean);
  const course = existing.length ? existing : places;
  const active = course.find((place) => place.key === selected) || course[0];
  const apply = (keys, selectedPost = null) => {
    if (!patch({ course: keys })) return;
    pick(selectedPost || byPoint.get(keys[0])?.key);
    edit(false);
    go("home");
  };
  const pages = {
    home: Itinerary,
    write: StopEntry,
    library: Journal,
    taste: TasteRoute,
  };
  const Page = pages[screen] || Itinerary;
  return (
    <>
      <Page
        {...props}
        {...{ course, active, apply }}
        customize={() => edit(true)}
      />
      {editing && (
        <EditCourse {...{ course, places, apply }} close={() => edit(false)} />
      )}
    </>
  );
}
