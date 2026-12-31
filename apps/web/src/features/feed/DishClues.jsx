import React from "react";
import { ArrowUpRight, Sprout } from "lucide-react";
import Button from "../../ui/Button";
import { ingredientWords, sameIngredient, sameDish } from "./discovery";
import "./dish-clues.css";

export default function DishClues({ post, index, explore }) {
  const words = ingredientWords(post);
  const rest = sameDish(index, post).filter(
    (item) => item.id !== post.id && (item.tasting?.signature || item.note),
  );
  if (!words.length && !rest.length) return null;
  return (
    <>
      {words.length > 0 && (
        <div className="dish-clues">
          <span>
            <Sprout size={16} />
            떠올린 재료
          </span>
          <div>
            {words.map((word) =>
              sameIngredient(index, word).length > 1 ? (
                <Button key={word} onClick={() => explore("ingredient", word)}>
                  {word}
                  <ArrowUpRight size={13} />
                </Button>
              ) : (
                <span key={word}>{word}</span>
              ),
            )}
          </div>
        </div>
      )}
      {rest.length > 0 && (
        <Button className="other-take" onClick={() => explore("dish")}>
          <span>
            같은 메뉴, 다른 한 입 <ArrowUpRight size={14} />
          </span>
          <b>{rest[0].tasting?.signature || rest[0].note}</b>
        </Button>
      )}
    </>
  );
}
