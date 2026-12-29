import Button from "../../ui/Button";
import React from "react";
import { Check } from "lucide-react";
import { ProductPack } from "../../ui/ProductPack";
import { productIds } from "../taste/flavour";
import { products } from "../taste/products";
export const groups = ["라면", "탄산음료", "과자"];
const cardIds = [productIds.ramyun, productIds.drink, productIds.snack];
export default function ProductPicker({ group, variant, pair, data, save }) {
  const answers = data.answers;
  const choose = (category, i) => {
    let arr = answers[category] || [];
    save({
      answers: {
        ...answers,
        [category]:
          i < 0
            ? [i]
            : arr.includes(i)
              ? arr.filter((x) => x !== i)
              : [...arr.filter((x) => x >= 0), i],
      },
    });
  };
  return (
    <section key={group} className="picker">
      {variant === 2 && <h3>{groups[group]}</h3>}
      <div className="cards">
        {products[group].map((p, i) => {
          if (variant === 1 && Math.floor(i / 2) !== pair) return null;
          let on = answers[group]?.includes(i);
          return (
            <Button
              key={i}
              aria-pressed={!!on}
              className={"card " + (on ? "on" : "")}
              onClick={() => {
                if (variant === 1)
                  save({
                    answers: {
                      ...answers,
                      [group]: [
                        ...(answers[group] || []).filter(
                          (x) => x >= 0 && Math.floor(x / 2) !== pair,
                        ),
                        ...(on ? [] : [i]),
                      ],
                    },
                  });
                else choose(group, i);
              }}
            >
              <div className="image">
                <ProductPack id={cardIds[group][i]} />
              </div>
              <div className="label">
                <b>{p[0]}</b>
                <small>{p[3]}</small>
              </div>
              <span className="tick">{on && <Check size={16} />}</span>
            </Button>
          );
        })}
      </div>
      {variant !== 1 && (
        <div className="skip">
          {["좋아하는 제품이 없어요", "먹어본 적 없어요"].map((x, i) => (
            <Button
              key={x}
              className={answers[group]?.includes(-i - 1) ? "active" : ""}
              onClick={() => choose(group, -i - 1)}
            >
              {x}
            </Button>
          ))}
        </div>
      )}
    </section>
  );
}
