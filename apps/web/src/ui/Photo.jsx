import React, { useEffect, useRef, useState } from "react";
import { loadPhoto } from "../features/sync/api";
import { useAccount } from "../features/sync/AccountContext";
import Button from "./Button";

export default function Photo({ meal, priority = false }) {
  const { user, cloud } = useAccount();
  const [url, setURL] = useState("");
  const [attempt, retry] = useState(0);
  const placeholder = useRef(null);
  useEffect(() => {
    if (!meal.photoKey) return;
    let active = true;
    let observer;
    function load() {
      observer?.disconnect();
      loadPhoto(user, meal, !cloud?.["meal:" + meal.id]?.version)
        .then((src) => {
          if (active) setURL(src || null);
        })
        .catch(() => {
          if (active) setURL(null);
        });
    }
    // Defer private downloads as well as browser image decoding.
    if (
      !priority &&
      placeholder.current &&
      typeof IntersectionObserver !== "undefined"
    ) {
      observer = new IntersectionObserver(
        ([entry]) => {
          if (entry?.isIntersecting) load();
        },
        { rootMargin: "350px" },
      );
      observer.observe(placeholder.current);
    } else load();
    return () => {
      active = false;
      observer?.disconnect();
    };
  }, [meal.photoKey, meal.id, user, attempt]);
  if (!meal.photoKey && !meal.img) return null;
  if (!meal.img && !url)
    return url === null ? (
      <Button
        onClick={() => {
          setURL("");
          retry((n) => n + 1);
        }}
      >
        사진 다시 불러오기
      </Button>
    ) : (
      <div
        className="food"
        ref={placeholder}
        aria-label="사진 불러오는 중"
        role="status"
      />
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
