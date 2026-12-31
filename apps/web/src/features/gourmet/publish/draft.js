import { venueId } from "../venue";
import { dateOf, day, seriesOf } from "../history/visits";
import { localRecordId } from "../../meals/recordId";
import { anchorFields, criteria } from "../model";

export function draft(
  source,
  visit = null,
  repeat = /** @type {boolean | "other"} */ (false),
) {
  const other = repeat === "other";
  const saved = source && !source.sample && !repeat ? source : null;
  return {
    date: saved ? dateOf(saved) : day(),
    place: source?.place ?? "",
    name: other ? "" : (source?.name ?? ""),
    paidPrice: saved?.paidPrice ?? visit?.paidPrice ?? null,
    fairPrice: saved?.fairPrice ?? visit?.fairPrice ?? null,
    consistency: saved?.consistency ?? null,
    img: repeat ? "" : (source?.img ?? ""),
    address: source?.address ?? "",
    point: source?.point ?? null,
    visits: other ? 1 : repeat ? source.visits + 1 : (saved?.visits ?? 1),
    tip: saved?.tip ?? "",
    vibe: saved?.vibe ?? "",
    type: saved?.type ?? "",
    texture: saved?.texture ?? "",
    stats: saved?.stats ?? [],
    notes: criteria.map((_, index) => saved?.notes[index] ?? ""),
    axis: !other && source?.axis === "짠맛" ? 1 : 0,
    mode: saved?.unanswered ? null : (saved?.mode ?? visit?.sense ?? null),
    private: saved?.private ?? true,
    sponsored: saved?.sponsored ?? false,
  };
}

export function toItem(
  form,
  source,
  point,
  repeat = /** @type {boolean | "other"} */ (false),
) {
  const mode = form.mode ?? 1;
  const votes = [0, 0, 0];
  if (!form.private && !form.sponsored && form.mode != null) votes[mode]++;
  const other = repeat === "other";
  const origin = other ? null : source?.sample ? source.id : source?.origin;
  return {
    id: source && !source.sample && !repeat ? source.id : localRecordId(),
    ...(source && (repeat || source.venue) && { venue: venueId(source) }),
    paidPrice: form.paidPrice,
    fairPrice: form.fairPrice,
    ...(!repeat &&
      source?.satisfaction != null && { satisfaction: source.satisfaction }),
    consistency: form.consistency,
    ...(!other &&
      source &&
      !source.sample && {
        series: seriesOf(source),
        time: repeat ? undefined : source.time,
      }),
    date: form.date,
    ...(origin && { origin }),
    sample: false,
    author: "나",
    place: form.place.trim(),
    name: form.name.trim(),
    img: form.img,
    address: form.address.trim(),
    point,
    tip: form.tip.trim(),
    vibe: form.vibe.trim(),
    type: form.type.trim(),
    texture: form.texture,
    stats: form.stats,
    visits: form.visits,
    notes: form.notes.map((text) => text.trim()),
    ...anchorFields(form.axis),
    mode,
    votes,
    unanswered: form.mode == null,
    private: form.private,
    sponsored: form.sponsored,
  };
}
