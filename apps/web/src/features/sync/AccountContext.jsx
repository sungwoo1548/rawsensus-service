import { createContext, useContext } from "react";
export const AccountContext = createContext({
  user: null,
  cloud: null,
  syncState: "guest",
});
export function useAccount() {
  return useContext(AccountContext);
}
