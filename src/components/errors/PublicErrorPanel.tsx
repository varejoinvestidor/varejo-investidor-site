import Image from "next/image";
import { RecoveryRedirect } from "./RecoveryRedirect";
import styles from "./PublicErrorPanel.module.css";

const messages = {
  pt: {
    missing: { title: "Esta página não foi encontrada", text: "O endereço pode ter mudado ou a página não está mais disponível." },
    failure: { title: "Não foi possível carregar esta página", text: "Houve um problema ao abrir esta página. Você pode tentar novamente ou continuar pelo início do Varejo Investidor." },
    home: "Ir para a página inicial",
    retry: "Tentar novamente",
  },
  en: {
    missing: { title: "This page could not be found", text: "The address may have changed or the page may no longer be available." },
    failure: { title: "We couldn’t load this page", text: "Something went wrong while opening this page. You can try again or continue from the Varejo Investidor homepage." },
    home: "Go to the homepage",
    retry: "Try again",
  },
} as const;

export function PublicErrorPanel({ kind, language, home, redirect, onRetry }: {
  kind: "missing" | "failure";
  language: "pt" | "en";
  home: string;
  redirect: boolean;
  onRetry?: () => void;
}) {
  const copy = messages[language];
  return (
    <main className={styles.screen} lang={language === "pt" ? "pt-BR" : "en"} dir="ltr" aria-labelledby="recovery-title">
      <div className={styles.panel}>
        <Image className={styles.art} src="/banners/cards/study.webp" width={360} height={240} alt="" loading="eager" unoptimized />
        <div>
          <p className={styles.brand}>Varejo Investidor {kind === "missing" ? "· 404" : ""}</p>
          <h1 id="recovery-title">{copy[kind].title}</h1>
          <p className={styles.text}>{copy[kind].text}</p>
          <div className={styles.actions}>
            <a className={styles.primary} href={home}>{copy.home}</a>
            {onRetry ? <button className={styles.secondary} type="button" onClick={onRetry}>{copy.retry}</button> : null}
          </div>
          {redirect ? <RecoveryRedirect key={home} href={home} language={language} /> : null}
        </div>
      </div>
    </main>
  );
}

export function ProtectedErrorPanel({ kind, language, onRetry }: {
  kind: "missing" | "failure";
  language: "pt" | "en";
  onRetry?: () => void;
}) {
  const copy = messages[language];
  return (
    <main className={styles.screen} lang={language === "pt" ? "pt-BR" : "en"} dir="ltr" aria-labelledby="recovery-title">
      <div className={styles.plainPanel}>
        <h1 id="recovery-title">{copy[kind].title}</h1>
        {onRetry ? <button className={styles.secondary} type="button" onClick={onRetry}>{copy.retry}</button> : null}
      </div>
    </main>
  );
}
