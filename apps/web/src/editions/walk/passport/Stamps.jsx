import React from "react";
import { Utensils } from "lucide-react";
export function house(post) {
  return post.mapInfo?.point
    ? String(post.mapInfo.point)
    : "name:" + post.place.trim();
}

export function collect(meals) {
  const groups = new Map();
  for (const meal of meals) {
    const key = house(meal);
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push(meal);
  }
  return groups;
}

export function Seal({ count, time }) {
  return (
    <span className="passport-seal">
      <span>VISIT</span>
      <b>{count}회</b>
      <time>
        {new Date(time)
          .toLocaleDateString("sv-SE")
          .slice(2)
          .replaceAll("-", ".")}
      </time>
    </span>
  );
}

export function Photograph({ post }) {
  return (
    <span className="passport-photo">
      {post.img ? (
        <img src={post.img} alt={post.dish} />
      ) : (
        <Utensils size={26} />
      )}
      {post.sample && post.img && <span>AI 예시 사진</span>}
    </span>
  );
}
