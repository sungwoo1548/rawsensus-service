import React, { useEffect, useState } from "react";
import { get } from "idb-keyval";
export default function Photo({ meal, priority = false }) {
  const [url, setURL] = useState("");
  useEffect(() => {
    let active = true;
    if (meal.photoKey)
      get(meal.photoKey)
        .then((src) => {
          if (active) setURL(src || null);
        })
        .catch(() => {
          if (active) setURL(null);
        });
    return () => {
      active = false;
    };
  }, [meal.photoKey]);
  if (!meal.photoKey && !meal.img) return null;
  if (!meal.img && !url)
    return (
      <small>
        {url === null ? "사진을 불러오지 못했어요." : "사진을 불러오는 중"}
      </small>
    );
  return (
    <img
      className="food"
      loading={priority ? "eager" : "lazy"}
      fetchPriority={priority ? "high" : "auto"}
      alt={meal.dish}
      src={meal.img || url}
    />
  );
}
