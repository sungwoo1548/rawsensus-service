import React, { useState } from "react";
import { ChevronRight, CircleUserRound } from "lucide-react";
import Button from "../../../ui/Button";
import Sheet from "../../../ui/Sheet";
import { GuideAccess } from "../account/GuideAccount";
import ProfileGrid from "./ProfileGrid";
import VisitedList from "./VisitedList";
import { venues } from "../venue";

export default function Profile(props) {
  const { following, openAuthor, go, items } = props;
  const [list, openList] = useState("");
  const close = () => openList("");
  const mine = items.filter((m) => !m.sample || props.records[m.id]);
  const places = venues(mine);
  return (
    <>
      <GuideAccess {...props} />
      <section className="gs-screen">
        <ProfileGrid {...props} {...{ mine, places, openList }} />
      </section>
      {(list === "방문 매장" || list === "메뉴") && (
        <VisitedList {...props} {...{ mine, places, list, close }} />
      )}
      {list === "팔로우" && (
        <Sheet title="팔로우한 평가자" close={close}>
          <div className="rs-info rs-profile-menu">
            {following.map((name) => (
              <Button
                key={name}
                className="rs-option"
                aria-label={name + "의 기록 보기"}
                onClick={() => openAuthor(name)}
              >
                <CircleUserRound size={28} />
                <span>
                  {name}
                  <small>
                    공개 메뉴{" "}
                    {
                      items.filter((m) => m.author === name && !m.private)
                        .length
                    }
                    개
                  </small>
                </span>
                <ChevronRight size={17} />
              </Button>
            ))}
            {!following.length && (
              <>
                <p>아직 팔로우한 평가자가 없어요.</p>
                <Button variant="primary" onClick={() => go("trail")}>
                  평가자 둘러보기
                </Button>
              </>
            )}
          </div>
        </Sheet>
      )}
    </>
  );
}
