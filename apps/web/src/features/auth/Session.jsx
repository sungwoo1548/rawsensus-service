import BrandMark from "../../ui/BrandMark";
import React, { useState, useEffect } from "react";
export function Session({ children }) {
  const [session, setSession] = useState(null);
  useEffect(() => {
    let active = true,
      unsubscribe;
    const failed = () => {
      if (active) setSession({ user: null, auth: null });
    };
    import("./googleAuth")
      .then((auth) => {
        if (!active) return;
        unsubscribe = auth.observeUser((user) => {
          if (active)
            setSession((previous) => ({
              user,
              auth,
              showAccount: previous?.user === null && !!user,
            }));
        }, failed);
      })
      .catch(failed);
    return () => {
      active = false;
      unsubscribe?.();
    };
  }, []);
  if (!session)
    return (
      <div className="opening" role="status" aria-label="Rawsensus 여는 중">
        <BrandMark />
      </div>
    );
  return children(session);
}
