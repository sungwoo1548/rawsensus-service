import React, { useState } from "react";
import {
  ArrowUpRight,
  ChevronDown,
  ChevronUp,
  ClipboardList,
  CircleUserRound,
  PenLine,
} from "lucide-react";
import Button from "../../../ui/Button";
import { ProductPack } from "../../../ui/ProductPack";
import Timeline from "../history/Timeline";
import { VenueLink } from "../history/VenueHistory";
import { venueId, venues, samePlace } from "../venue";
import StoreMenus from "./StoreMenus";
import NextDish from "./NextDish";
import Hero from "./Hero";
import Evidence from "./Evidence";
import { count, fit, preference, reference } from "./taste";
import "./dish.css";
function Tip({ item, openAuthor, following }) {
  const own = item.author === "나";
  const tip = item.tip || item.notes?.[4];
  const text = tip && <b>“{tip}”</b>;
  if (own)
    return (
      <div className="gd-tip">
        <span className="gd-spread">
          <span>
            <CircleUserRound size={16} />내 기록 · 이 메뉴 {item.visits}회
          </span>
          {item.texture}
        </span>
        {text}
      </div>
    );
  return (
    <Button className="gd-tip" onClick={() => openAuthor(item.author)}>
      <span className="gd-spread">
        <span>
          <CircleUserRound size={16} />
          {following.includes(item.author)
            ? "팔로잉 · "
            : item.visits > 1 && "단골 "}
          {item.author}
          {item.visits > 0 && " · " + item.visits + "회 방문"}
        </span>
        <span>
          <ArrowUpRight size={16} />
        </span>
      </span>
      {text}
    </Button>
  );
}

function Fit({ item, prefs, setPref, adjusted }) {
  const [config, show] = useState(false);
  const total = count(item);
  if (!total && item.unanswered) return null;
  return (
    <div className="gd-fit gd-product-fit">
      <ProductPack id={item.axis === "맵기" ? "shin" : "pocachip"} />
      <div className="gd-spread">
        <strong>
          {total ? fit(item, prefs) : item.anchor + " 기준 · " + item.axis}
        </strong>
        {total > 0 && (
          <Button aria-expanded={config} onClick={() => show(!config)}>
            내 기준{" "}
            {config ? <ChevronUp size={15} /> : <ChevronDown size={15} />}
          </Button>
        )}
      </div>
      <p>
        {total === 1
          ? reference(item) + " 느꼈어요. (1명)"
          : total
            ? total +
              "명 중 " +
              item.votes[item.mode] +
              "명이 " +
              reference(item) +
              " 느꼈어요."
            : item.author + " · " + item.answer[item.mode] + " (집계 제외)"}
      </p>
      {config && (
        <>
          <h3>
            {item.anchor} 기준으로 좋아하는 {item.axis}
          </h3>
          <div className="gd-choices">
            {item.words.map((word, i) => (
              <Button
                key={word}
                aria-pressed={preference(item, prefs) === i}
                onClick={() => setPref(item.axis === "맵기" ? 0 : 1, i)}
              >
                {word}
              </Button>
            ))}
          </div>
          <small>
            {!adjusted && "체험용 기본값이에요. "}이 기준은 {item.axis} 비교에만
            사용해요.
          </small>
        </>
      )}
    </div>
  );
}

function Scale({ item }) {
  const total = count(item);
  if (!item.stats?.length) return null;
  return (
    <div className="gd-scale">
      <div className="gd-spread">
        <h3>맛과 식감</h3>
        <small>
          {total > 1
            ? total + "명 · 강도 중앙값"
            : item.author === "나"
              ? "내 기록"
              : item.author + "의 기록"}
        </small>
      </div>
      {item.stats.map(([name, value, word]) => (
        <div className="gd-intensity" key={name}>
          <span>{name}</span>
          <span
            className="gd-track"
            role="img"
            aria-label={"5단계 중 " + value}
          >
            {[1, 2, 3, 4, 5].map((v) => (
              <i key={v} className={v <= value ? "gd-on" : ""} />
            ))}
          </span>
          <strong>{word}</strong>
        </div>
      ))}
    </div>
  );
}

export default function DishCard(props) {
  const { item, visit, edit, records } = props;
  const [evidence, show] = useState(false);
  const own = item.author === "나";
  const menus = samePlace(props.items, item);
  const allMenus = samePlace(props.allItems, item);
  const stores = venues(props.items);
  return (
    <>
      <Hero
        {...props}
        items={stores}
        coverPhoto={allMenus.find((m) => m.sample && m.img)}
      />
      <StoreMenus
        key={venueId(item)}
        {...props}
        menus={menus}
        allMenus={allMenus}
      />
      <Tip {...props} />
      <VenueLink key={"venue:" + item.id} item={item} menus={allMenus} />
      <Timeline
        key={"history:" + item.id}
        item={item}
        history={item.history.filter(
          (row) => !row.sponsored && (item.private || !row.private),
        )}
      />
      <Fit key={item.id} {...props} />
      <Scale item={item} />
      <div className="gd-actions">
        <Button className="gd-soft" onClick={() => show(true)}>
          <ClipboardList size={16} />
          평가 근거
        </Button>
        <Button
          variant="primary"
          onClick={() => (own ? edit(item) : visit(item))}
        >
          <PenLine size={16} />
          {own ? "기록 수정" : records[item.id] ? "내 평가 비교" : "먹어봤어요"}
        </Button>
      </div>
      {own && (
        <Button className="rh-again" onClick={() => edit(item, true)}>
          재방문 기록하기
        </Button>
      )}
      {evidence && <Evidence {...props} close={() => show(false)} />}
      {!props.map && <NextDish {...props} items={stores} />}
    </>
  );
}
