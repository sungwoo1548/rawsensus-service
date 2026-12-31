import TastingSummary from "./tasting/TastingSummary";
import React from "react";
import { useAccount } from "../sync/AccountContext";
import { BrandLogo } from "../../ui/BrandMark";
import ScoreSummary from "./ScoreSummary";
import PlaceCard from "./PlaceCard";
import "./note-preview.css";

export default function NotePreview({
  form,
  image,
  mapImage,
  publish,
  sampleLabel = "",
}) {
  const { user } = useAccount();
  const author = publish
    ? form.nickname.trim() || "익명"
    : user?.displayName || "나";
  return (
    <div
      className="compose-scroll"
      role="region"
      aria-label="시식 노트 미리보기"
    >
      <article className="note-proof">
        <div className="proof-head">
          <BrandLogo />
          <span>{sampleLabel || (publish ? "피드 공개" : "나만 보기")}</span>
        </div>
        {image && <img className="food" src={image} alt={form.dish.trim()} />}
        <h3>{form.dish.trim()}</h3>
        {!publish && form.mapInfo ? (
          <PlaceCard form={form} image={mapImage} />
        ) : (
          <div className="proof-place">{form.place.trim()}</div>
        )}
        <TastingSummary value={form.tasting} />
        {form.note.trim() && <p>{form.note.trim()}</p>}
        {form.scores.some(Boolean) && (
          <ScoreSummary scores={form.scores} showPending />
        )}
        <div className="proof-signature">
          <span>평가자</span>
          <b>{sampleLabel ? "나" : author}</b>
        </div>
      </article>
    </div>
  );
}
