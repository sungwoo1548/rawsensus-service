import React from "react";
import { ChevronRight } from "lucide-react";
import Button from "../../ui/Button";
import { createLocalMeals } from "../menuPreview/localMeals";
import { samples } from "./examples";
import { day } from "./history/visits";
import { draft, toItem } from "./publish/draft";
import { previousMenu } from "./publish/MenuSwitch";

function missingVisits({ entries, records }) {
  return createLocalMeals().flatMap((meal) => {
    const menu = samples.find((m) => "local-" + m.id === meal.id);
    if (!menu || records[menu.id] || previousMenu(entries, menu, menu.name))
      return [];
    return [{ meal, menu }];
  });
}

function addVisits(state) {
  const added = missingVisits(state).map(({ meal, menu }) => {
    // Use the regular first-visit editor format, without the example author's
    // repeat visits, price estimates or community votes.
    const form = {
      ...draft(menu),
      date: day(meal.time),
      tip: meal.note,
      vibe: menu.vibe,
      type: menu.type,
      texture: meal.tasting.textures[0],
      notes: [...menu.notes.slice(0, 4), ""],
      private: false,
    };
    return { ...toItem(form, menu, menu.point), time: meal.time };
  });
  return { entries: [...added, ...state.entries] };
}

export default function LocalVisits(props) {
  const count = missingVisits(props).length;
  function add() {
    if (!props.save(addVisits)) return;
    props.openCollection(0);
    props.toast("이 브라우저에 강남역 방문 기록을 추가했어요.");
  }
  return count ? (
    <Button className="rs-option" onClick={add}>
      강남역 {count}곳을 내 기록에 추가 <ChevronRight size={16} />
    </Button>
  ) : (
    <p>강남역 3곳이 내 기록에 있어요.</p>
  );
}
