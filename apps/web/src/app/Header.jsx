import Button from "../ui/Button";
import UserInitial from "../ui/UserInitial";
import { BrandLogo } from "../ui/BrandMark";
import React from "react";
import { useAccount } from "../features/sync/AccountContext";
import {
  BookOpen,
  House,
  ChartNoAxesColumn,
  Utensils,
  Plus,
  Crown,
} from "lucide-react";
const tabs = [
  { label: "피드", Icon: House, target: "feed" },
  { label: "가이드", Icon: BookOpen, target: "guide" },
  { label: "식사 기록", Icon: Plus, target: "new" },
  { label: "취향", Icon: ChartNoAxesColumn, target: "note" },
  { label: "내 식사", Icon: Utensils, target: "journal" },
];
export default function Header({
  view,
  compose,
  page,
  data,
  user,
  name,
  openModal,
}) {
  const { syncState } = useAccount();
  return (
    <header>
      <Button className="brand" onClick={() => view("feed")}>
        <BrandLogo />
      </Button>
      <nav aria-label="주요 메뉴">
        {tabs.map(({ label, Icon, target }) => (
          <Button
            key={label}
            onClick={() => {
              if (target === "new") return compose();
              if (
                target === "note" &&
                page !== "taste" &&
                (data.tasteProgress ||
                  (!data.history.length && page !== "note"))
              )
                return view("taste");
              view(target);
            }}
            aria-label={label}
            aria-current={
              page === target || (page === "taste" && target === "note")
                ? "page"
                : undefined
            }
            className={
              target === "new" ? "compose" : page === target ? "active" : ""
            }
          >
            <Icon
              size={target === "new" ? 29 : 21}
              strokeWidth={1.7}
              aria-hidden="true"
            />
            {target !== "new" && label}
          </Button>
        ))}
      </nav>
      <aside>
        <Button className="upgrade" onClick={() => openModal("pro")}>
          <Crown size={17} /> Plus
        </Button>
        {user ? (
          <Button
            className="avatar"
            data-cloud={syncState}
            aria-label="내 계정"
            onClick={() => openModal("account")}
          >
            <UserInitial name={name} />
          </Button>
        ) : (
          <Button className="login-link" onClick={() => openModal("account")}>
            로그인
          </Button>
        )}
      </aside>
    </header>
  );
}
