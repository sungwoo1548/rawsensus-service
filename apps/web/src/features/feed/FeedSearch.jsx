import React, { useRef } from "react";
import { MapPin, Search, X } from "lucide-react";
import Button from "../../ui/Button";
import { ingredientWords, neighborhood } from "./discovery";
import "./feed-search.css";

function suggestions(posts) {
  const places = new Set();
  const ingredients = new Set();
  const textures = new Set();
  for (const post of posts) {
    const area = neighborhood(post);
    if (area) places.add(area);
    for (const word of ingredientWords(post)) ingredients.add(word);
    for (const word of post.tasting?.textures ?? []) textures.add(word);
  }
  // Give each kind of discovery a turn before showing another of the same kind.
  const groups = [places, ingredients, textures].map((set) => [...set]);
  const terms = new Set();
  for (let i = 0; i < 6 && terms.size < 6; i++) {
    for (const group of groups) if (group[i]) terms.add(group[i]);
  }
  return [...terms]
    .slice(0, 6)
    .map((word) => ({ word, area: places.has(word) }));
}

export default function FeedSearch({ posts, query, update }) {
  const field = useRef(null);
  const options = query.trim() ? [] : suggestions(posts);
  return (
    <div className="feed-search" role="search" aria-label="피드">
      <div className="feed-search-field">
        <Search size={18} aria-hidden="true" />
        <input
          ref={field}
          type="search"
          autoFocus
          enterKeyHint="search"
          aria-label="피드 검색어"
          placeholder="동네, 식당, 메뉴, 떠오른 재료"
          value={query}
          onChange={(e) => update({ query: e.target.value })}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.nativeEvent.isComposing)
              e.currentTarget.blur();
          }}
        />
        {query && (
          <Button
            aria-label="검색어 지우기"
            onClick={() => {
              update({ query: "" });
              field.current.focus();
            }}
          >
            <X size={17} />
          </Button>
        )}
      </div>
      {options.length > 0 && (
        <div
          className="feed-search-terms"
          role="group"
          aria-label="피드의 동네와 작성자가 떠올린 재료·식감"
        >
          {options.map(({ word, area }) => (
            <Button
              key={word}
              onClick={() => {
                field.current.blur();
                update({ query: word });
              }}
            >
              <span>
                {area ? (
                  <MapPin size={14} aria-hidden="true" />
                ) : (
                  <i aria-hidden="true">#</i>
                )}
                {word}
              </span>
            </Button>
          ))}
        </div>
      )}
    </div>
  );
}
