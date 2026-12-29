import React, { useState } from "react";
import { ArrowUpRight, MapPin } from "lucide-react";
import { mapLink, mapNames } from "../../../shared/mapLinks";
import "./place-card.css";

function Thumbnail({ image }) {
  const [failed, fail] = useState(false);
  return (
    <span className="place-thumb" aria-hidden="true">
      {image && !failed ? (
        <img
          src={image}
          alt=""
          referrerPolicy="no-referrer"
          onError={() => fail(true)}
        />
      ) : (
        <MapPin size={36} fill="currentColor" />
      )}
    </span>
  );
}

export function PlaceLink({ info }) {
  const link = mapLink(info?.url);
  if (!link) return null;
  return (
    <a
      className="meal-location"
      href={link.url}
      target="_blank"
      rel="noopener noreferrer"
    >
      <MapPin size={15} />
      <span>{info.address.trim() || mapNames[link.provider]}</span>
      <ArrowUpRight size={14} />
    </a>
  );
}

export default function PlaceCard({ form, image }) {
  const link = mapLink(form.mapInfo?.url);
  if (!link) return null;
  const address = form.mapInfo.address.trim();
  return (
    <a
      className="place-card"
      href={link.url}
      target="_blank"
      rel="noopener noreferrer"
    >
      <Thumbnail key={image} image={image} />
      <span className="place-copy">
        <span className="place-source">
          {mapNames[link.provider]} <ArrowUpRight size={14} />
        </span>
        <strong>{form.place.trim() || "식당 이름을 입력해 주세요"}</strong>
        {address && <span className="place-address">{address}</span>}
      </span>
    </a>
  );
}
