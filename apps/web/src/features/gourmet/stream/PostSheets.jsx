import React from "react";
import { MapPin, NotebookPen, UserRound, Utensils } from "lucide-react";
import Button from "../../../ui/Button";
import Sheet from "../../../ui/Sheet";
import { recognitionRule } from "../history/value";
import Evidence from "../discovery/Evidence";

function Options({ item, close, openDish, setMap, openAuthor, go, edit }) {
  const own = !item.sample;
  return (
    <Sheet title={item.place} close={close}>
      <div className="rs-info">
        <Button className="rs-option" onClick={() => openDish(item.id)}>
          <Utensils size={18} />
          메뉴별 평가 보기
        </Button>
        <Button
          className="rs-option"
          onClick={() => {
            close();
            setMap(true, item.id);
          }}
        >
          <MapPin size={18} />
          지도에서 보기
        </Button>
        <Button
          className="rs-option"
          onClick={() => (own ? go("mine") : openAuthor(item.author))}
        >
          <UserRound size={18} />
          {own ? "내 기록" : item.author + "의 기록"}
        </Button>
        <Button className="rs-option" onClick={() => edit(item, own)}>
          <NotebookPen size={18} />
          {own ? "재방문 기록하기" : "이 메뉴 기록하기"}
        </Button>
      </div>
    </Sheet>
  );
}

export default function PostSheets(props) {
  const { item, openDish, sheet, close } = props;
  return (
    <>
      {sheet === "evidence" && <Evidence {...props} close={close} />}
      {sheet === "options" && <Options {...props} close={close} />}
      {sheet === "badge" && (
        <Sheet title="인정메뉴" close={close}>
          <div className="rs-info">
            <strong>{item.name}</strong>
            <p>{recognitionRule}</p>
            <Button variant="primary" onClick={() => openDish(item.id)}>
              메뉴 평가 보기
            </Button>
          </div>
        </Sheet>
      )}
      {sheet === "share" && (
        <Sheet title="매장 정보" close={close}>
          <div className="rs-info">
            <p>
              {item.place} · {item.name}
            </p>
            <p>{item.address}</p>
          </div>
        </Sheet>
      )}
    </>
  );
}
