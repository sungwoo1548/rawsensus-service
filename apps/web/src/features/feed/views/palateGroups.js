import { ingredientWords } from "../discovery";

const axes = {
  식감: ({ tasting: t }) => [...(t?.textures || []), t?.sensation],
  맛: ({ tasting: t }) => [t?.lead, t?.support, t?.finish],
  재료: ingredientWords,
};

export function palateGroups(posts) {
  const groups = [];
  for (const [axis, read] of Object.entries(axes)) {
    const options = new Map();
    for (const post of posts) {
      for (const word of new Set(read(post).filter(Boolean))) {
        if (!options.has(word)) options.set(word, []);
        options.get(word).push(post);
      }
    }
    if (options.size) {
      const words = [...options.keys()].sort(
        (a, b) => options.get(b).length - options.get(a).length,
      );
      groups.push({ axis, words, options });
    }
  }
  const other = posts.filter(
    (post) => !Object.values(axes).some((read) => read(post).some(Boolean)),
  );
  if (other.length) {
    const options = new Map();
    for (const post of other) {
      if (!options.has(post.dish)) options.set(post.dish, []);
      options.get(post.dish).push(post);
    }
    groups.push({ axis: "메뉴", words: [...options.keys()], options });
  }
  return groups;
}

export function angle(index, total) {
  return (360 * index) / total + (total === 4 ? 45 : 0);
}

export function wordPosition(index, total) {
  const radians = (angle(index, total) * Math.PI) / 180;
  return {
    left: 50 + (total === 5 ? 39 : 41) * Math.sin(radians) + "%",
    top: 50 - 42 * Math.cos(radians) + "%",
  };
}
