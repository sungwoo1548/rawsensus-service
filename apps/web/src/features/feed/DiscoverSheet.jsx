import React from "react";
import { ArrowUpRight, Check, Utensils } from "lucide-react";
import Sheet from "../../ui/Sheet";
import Button from "../../ui/Button";
import Photo from "../../ui/Photo";
import { storyText } from "./discovery";
import "./discover-sheet.css";

export default function DiscoverSheet({ collection, close, jump }) {
  const { title, posts, origin, label } = collection;
  return (
    <Sheet title={title} close={close}>
      <div className="discover-list">
        <p>
          {label} · {posts.length}개
        </p>
        {posts.map((post) => {
          const line = post.tasting?.signature || storyText(post);
          return (
            <Button
              key={post.id}
              aria-current={post.id === origin}
              onClick={() => jump(post.id)}
            >
              {post.img ? (
                <Photo meal={post} />
              ) : (
                <span className="bare-dish">
                  <Utensils size={22} />
                </span>
              )}
              <span className="discover-info">
                <small>
                  {post.place} · {post.author}
                </small>
                <b>{post.dish}</b>
                {line && <span>{line}</span>}
              </span>
              {post.id === origin ? (
                <Check size={18} />
              ) : (
                <ArrowUpRight size={18} />
              )}
            </Button>
          );
        })}
      </div>
    </Sheet>
  );
}
