import React, { useState, useRef } from "react";
import { ArrowUpRight, Eye, PenLine, ChevronRight, MapPin } from "lucide-react";
import Button from "../../ui/Button";
import Sheet from "../../ui/Sheet";
import TastingNote from "../meals/TastingNote";
import RatingFields from "../meals/RatingFields";
import NotePreview from "../meals/NotePreview";
import { clean } from "../meals/mealDraft";
import { menus } from "./restaurants";
import useMenuNotes from "./useMenuNotes";
import useLocalPosts from "./useLocalPosts";
import "./sampler.css";

function MenuNote({ menu, form, change, close, next, save }) {
  const [error, warn] = useState(false);
  const [preview, proof] = useState(false);
  const [scoreOpen, expand] = useState(false);
  const details = useRef(null);
  return (
    <Sheet
      title="메뉴별 시식 연습"
      close={close}
      action={
        <Button className="switch-menu" onClick={next}>
          다른 메뉴 <ChevronRight size={15} />
        </Button>
      }
    >
      <div className="composer">
        <div className="compose-scroll" hidden={preview}>
          <div className="sample-heading">
            <img src={menu.img} alt={menu.dish + " AI 예시 사진"} />
            <span>AI 예시 사진</span>
          </div>
          <div className="sample-place">
            <h3>{menu.dish}</h3>
            <a href={menu.source} target="_blank" rel="noreferrer">
              {menu.name} <ArrowUpRight size={14} />
            </a>
          </div>
          <a
            className="sample-address"
            href={
              "https://map.naver.com/p/search/" +
              encodeURIComponent(
                menu.name + " " + menu.address.replace(/ \d+층$/, ""),
              )
            }
            target="_blank"
            rel="noreferrer"
          >
            <MapPin size={14} /> {menu.address}
          </a>
          <p className="sample-cue">{menu.prompt}</p>
          <TastingNote {...{ form, change }} preset={menu} meals={[]} />
          <RatingFields
            sample
            {...{ form, change, details, scoreOpen, expand }}
          />
        </div>
        {preview && (
          <NotePreview
            sampleLabel="연습 · AI 예시 사진"
            form={form}
            publish={false}
            image={menu.img}
            mapImage=""
          />
        )}
        <div className="commit">
          {error ? (
            <p role="alert">
              저장하지 못했어요. 브라우저 저장 공간을 확인해 주세요.
            </p>
          ) : (
            <small>연습 기록은 이 브라우저의 내 식사에만 저장돼요.</small>
          )}
          <div className="note-actions">
            <Button className="preview-toggle" onClick={() => proof(!preview)}>
              {preview ? (
                <>
                  <PenLine size={16} />
                  계속 쓰기
                </>
              ) : (
                <>
                  <Eye size={16} />
                  미리보기
                </>
              )}
            </Button>
            <Button
              variant="primary"
              onClick={() => {
                if (!save(form)) warn(true);
              }}
            >
              내 식사에 저장
            </Button>
          </div>
        </div>
      </div>
    </Sheet>
  );
}

// Deliberately outside useJournal. Only the active app session holds these drafts.
export default function MenuSampler({
  visible,
  onSamples,
  showMeals,
  onPreview,
  showFeed,
  toast,
}) {
  const [index, pick] = useState(null);
  const [drafts, setDrafts] = useState({});
  const menu = menus[index];
  const { notes, save } = useMenuNotes({ drafts, pick, onSamples });
  const { enabled, toggle } = useLocalPosts({
    notes,
    onPreview,
    showFeed,
    toast,
  });
  if (!visible && !menu) return null;
  if (enabled && !menu)
    return (
      <div className="local-posts">
        <small>로컬 미리보기 3건 · AI 예시 사진</small>
        <Button onClick={toggle}>로컬 게시물 숨기기</Button>
      </div>
    );
  const initial = () => clean({ ...menu, ...notes[menu.id] });
  function commit(form) {
    if (!save(menu, form)) return false;
    const next = { ...drafts };
    delete next[menu.id];
    setDrafts(next);
    pick(null);
    showMeals();
    return true;
  }
  return (
    <>
      {visible && (
        <section className="menu-sampler" aria-label="강남역 메뉴 미리보기">
          <div className="line">
            <h2>강남역에서 맛보기</h2>
            <small>로컬 전용 · AI 예시 사진</small>
          </div>
          <div className="sample-grid">
            {menus.map((item, i) => (
              <Button
                key={item.id}
                onClick={() => pick(i)}
                aria-label={item.name + " " + item.dish + " 시식 연습"}
              >
                <img src={item.img} alt="" />
                <b>{item.name}</b>
                <span>{item.dish}</span>
                {drafts[item.id] ? (
                  <em>이어서 쓰기</em>
                ) : (
                  notes[item.id] && <em>내 식사에 저장됨</em>
                )}
              </Button>
            ))}
          </div>
          <Button className="show-local-posts" onClick={toggle}>
            3곳을 내 게시물로 미리보기
          </Button>
        </section>
      )}
      {menu && (
        <MenuNote
          key={menu.id}
          menu={menu}
          save={commit}
          form={drafts[menu.id] || initial()}
          change={(patch) =>
            setDrafts((last) => ({
              ...last,
              [menu.id]: { ...(last[menu.id] || initial()), ...patch },
            }))
          }
          next={() => pick((index + 1) % menus.length)}
          close={() => pick(null)}
        />
      )}
    </>
  );
}
