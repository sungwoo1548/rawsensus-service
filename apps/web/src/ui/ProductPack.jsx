import React from "react";
import "./product-pack.css";

export function Bowl({ color = "#ff552e" }) {
  return (
    <svg width="44" height="42" viewBox="0 0 50 48">
      <path
        d="M28 23L37 3M34 24L47 6"
        stroke="#272621"
        strokeWidth="3"
        strokeLinecap="round"
      />
      <path d="M2 19H48Q46 38 32 40V44H17V40Q4 37 2 19" fill={color} />
      <path
        stroke="#fff"
        strokeWidth="2.5"
        fill="none"
        strokeLinecap="round"
        d="M17 25v2m15-2v2m-12 3q5 6 9 0"
      />
    </svg>
  );
}

const packets = {
  shin: ["shin.jpg", 1.25],
  "jin-mild": ["jin.png", 1],
  ansung: ["ansung.jpg", 1.15],
  neoguri: ["neoguri.jpg", 1.29],
};

const packFiles = {
  pocachip: "pocachip.png",
  honeybutter: "honeybutter.png",
  saewookkang: "saewookkang.jpg",
  chocochip: "chocochip.png",
  coke: "coke.jpg",
  "pepsi-lime": "pepsi-lime.jpg",
  chilsung: "chilsung.png",
  "fanta-orange": "fanta-orange.png",
};

export function ProductPack({ id }) {
  const packet = packets[id];
  return (
    <span className="product-pack" data-product={id} aria-hidden="true">
      <img
        className={packet ? "ramyun-packet" : undefined}
        src={packet ? "/ramyun/" + packet[0] : "/practice/" + packFiles[id]}
        style={packet ? { "--pack-scale": packet[1] } : undefined}
        alt=""
        draggable="false"
      />
    </span>
  );
}
