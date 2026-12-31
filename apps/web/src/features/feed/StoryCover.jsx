import React from "react";
import { MapPin, ChevronRight } from "lucide-react";
import Button from "../../ui/Button";
import { neighborhood } from "./discovery";
import Photo from "../../ui/Photo";
import "./story-cover.css";

export default function StoryCover({
  post,
  priority,
  bookmark,
  explore,
  index,
}) {
  const area = neighborhood(post);
  const title = post.tasting?.signature?.trim();
  const nearby = area && index.areas.get(area)?.length > 1;
  const tag = area && (
    <>
      <MapPin size={15} />
      {area}
    </>
  );
  return (
    <div className={"story-cover" + (post.img ? "" : " no-photo")}>
      {post.img && <Photo priority={priority} key={post.img} meal={post} />}
      <div className="cover-tools">
        {area &&
          (nearby ? (
            <Button
              className="area-link"
              onClick={() => explore("area")}
              aria-label={area + " 게시물 모아보기"}
            >
              {tag}
              <ChevronRight size={14} />
            </Button>
          ) : (
            <span className="area-link">{tag}</span>
          ))}
        {bookmark}
      </div>
      {title && (
        <blockquote className={title.length > 24 ? "long-quote" : ""}>
          <span>{title}</span>
          <svg
            width="92"
            height="11"
            viewBox="0 0 92 11"
            fill="none"
            aria-hidden="true"
          >
            <path
              d="M1 8C20 3 62 -1 90 3C72 3 43 6 31 9"
              stroke="currentColor"
              strokeWidth="2.4"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </blockquote>
      )}
    </div>
  );
}
