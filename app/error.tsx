"use client";

import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { ProtectedErrorPanel, PublicErrorPanel } from "../src/components/errors/PublicErrorPanel";
import { publicRecoveryPath } from "../src/components/errors/publicRecoveryPath";

export default function ErrorBoundary({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  const pathname = usePathname();
  const [displayed, setDisplayed] = useState<{ path: string; locale?: string } | null>(null);
  const [retryAt, setRetryAt] = useState<string | null>(null);

  useEffect(() => {
    setDisplayed({ path: window.location.pathname, locale: document.documentElement.lang.split("-")[0] });
  }, [pathname]);

  const { isPublic, canRecover, home, language } = publicRecoveryPath(displayed?.path ?? pathname, displayed?.locale);
  if (!isPublic || (!pathname && !displayed)) {
    return <ProtectedErrorPanel kind="failure" language={language} onRetry={reset} />;
  }
  function retry() {
    setRetryAt(displayed?.path ?? pathname);
    reset();
  }

  return <PublicErrorPanel kind="failure" language={language} home={home} redirect={Boolean(displayed) && canRecover && retryAt !== displayed?.path} onRetry={retry} />;
}
