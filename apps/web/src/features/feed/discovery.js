import { tastingText } from "../../../shared/sensory";

// A neighborhood is opt-in. Never infer it from a private meal or GPS point.
const areaTag =
  /(?:^|\s)#(홍대|성수|강남|잠실|연남|이태원|부산|서울|제주|[가-힣\d]{1,12}(?:역|동|읍|구|시|군|로|길|시장|마을|거리|골목|해변|해수욕장|대입구))(?=\s|$|[.,!?])/u;
export function neighborhood(post) {
  return post.note?.match(areaTag)?.[1] || "";
}
export function storyText(post) {
  const area = neighborhood(post);
  return area && post.note.trimEnd().endsWith("#" + area)
    ? post.note
        .trimEnd()
        .slice(0, -area.length - 1)
        .trim()
    : post.note?.trim();
}
export const ingredientWords = (post) => [
  ...new Set(
    (post.tasting?.ingredient || "")
      .split(/[,·、，]/)
      .map((word) => word.trim())
      .filter(Boolean),
  ),
];
const compact = (text) => text.toLocaleLowerCase().replace(/\s+/gu, "");
const dishKey = (post) =>
  JSON.stringify([neighborhood(post), compact(post.place), compact(post.dish)]);
export function matches(post, term) {
  if (!term) return true;
  const words = term.trim().toLocaleLowerCase().split(/\s+/u);
  const text = [
    post.place,
    post.dish,
    post.author,
    post.note,
    tastingText(post.tasting),
  ]
    .join(" ")
    .toLocaleLowerCase();
  return words.every((word) => text.includes(word));
}

export function explorePosts(posts) {
  const areas = new Map(),
    dishes = new Map(),
    ingredients = new Map(),
    byId = new Map();
  function add(list, key, post) {
    if (!key) return;
    if (!list.has(key)) list.set(key, []);
    list.get(key).push(post);
  }
  for (const post of posts) {
    byId.set(post.id, post);
    add(areas, neighborhood(post), post);
    add(dishes, dishKey(post), post);
    for (const word of new Set(ingredientWords(post).map(compact)))
      add(ingredients, word, post);
  }
  return { areas, dishes, ingredients, byId };
}
export const sameDish = (index, post) => index.dishes.get(dishKey(post)) || [];
export const sameIngredient = (index, word) =>
  index.ingredients.get(compact(word)) || [];

// Re-read the collection from the latest public page on every render so a
// retracted post cannot remain visible through an open sheet.
export function collectionFor(index, selection) {
  if (!selection) return null;
  const { origin, kind, word } = selection;
  const source = index.byId.get(origin);
  if (!source) return null;
  if (kind === "area") {
    const area = neighborhood(source);
    if (!area) return null;
    return {
      origin,
      title: area + "에서 뭐 먹지?",
      label: "이 동네에 올라온 한 끼",
      posts: index.areas.get(area),
    };
  }
  if (kind === "ingredient") {
    const posts = sameIngredient(index, word);
    if (!posts.includes(source)) return null;
    return { origin, title: word, label: "이 재료를 떠올린 기록", posts };
  }
  return {
    origin,
    title: "같은 메뉴, 다른 한 입",
    label: source.place,
    posts: sameDish(index, source),
  };
}
