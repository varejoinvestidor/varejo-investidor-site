"use client";

import type { ReactNode } from "react";
import { getEliteSignalLabels } from "../../data/eliteSignalLabels";

type Props = {
  contactName?: string;
  locale?: string;
  signalId: string;
  asset: string;
  direction: string;
  entry: string;
  takeProfit: string;
  stopLoss: string;
  time?: string;
  className?: string;
  /** Índice (US500) ou par Forex, afeta o cartão de trade no topo da bolha. */
  variant?: "forex" | "index";
  /** 0 idle · 1 notificação · 2 mensagem · 3 análise (controlado pelo demo). */
  phase?: number;
};

export function WhatsAppPhoneSignal3D({
  contactName = "Varejo Investidor",
  locale = "pt",
  signalId,
  asset,
  direction,
  entry,
  takeProfit,
  stopLoss,
  time = "21:31",
  className = "",
  variant = "forex",
  phase = 3,
}: Props) {
  const labels = getEliteSignalLabels(locale);
  const isSell = Number(takeProfit) < Number(entry);
  const localizedDirection = isSell ? labels.sell : labels.buy;
  const assetLine = `🔔 ${asset} ${localizedDirection} ${entry}`;
  const showToast = phase >= 1;
  const showMessage = phase >= 2;
  const toastClass = phase === 1 ? "wa-notif-toast wa-notif-toast--pop" : "wa-notif-toast";

  return (
    <div className={`wa-phone-scene ${className}`} aria-label={labels.notice}>
      <div className="wa-phone-tilt">
        <div className="wa-phone-device">
          <div className="wa-phone-notch" aria-hidden />
          <div className="wa-phone-status">
            <span>{time}</span>
            <span className="wa-phone-status-icons" aria-hidden>
              ◉ ◉ ▮
            </span>
          </div>
          <div className="wa-phone-header">
            <button type="button" className="wa-phone-back" aria-hidden>
              ‹
            </button>
            <div className="wa-phone-avatar">VI</div>
            <div className="wa-phone-contact">
              <p className="wa-phone-contact-name">{contactName}</p>
              <p className="wa-phone-contact-sub">{labels.notice}</p>
            </div>
          </div>
          <div className="wa-phone-chat">
            {showMessage ? (
              <WaMessageBubble>
                {variant === "index" ? (
                  <IllustrativeTradeCard asset={asset} entry={entry} takeProfit={takeProfit} direction={localizedDirection} isSell={isSell} notice={labels.notice} />
                ) : (
                  <div className="wa-bubble-chart" aria-hidden>
                    <p className="wa-chart-title">
                      {asset} {localizedDirection}
                    </p>
                    <p className="wa-chart-sub">{labels.notice}</p>
                    <p className="wa-chart-prices">
                      <span>{entry}</span>
                      <span className="wa-chart-arrow">→</span>
                      <span>{takeProfit}</span>
                    </p>
                  </div>
                )}
                <div className="wa-bubble-text">
                  <p>🦅 {labels.signal}: {signalId}</p>
                  <p>{assetLine}</p>
                  <p>🎯 {labels.take}: {takeProfit}</p>
                  <p>🚫 {labels.stop}: {stopLoss}</p>
                </div>
                <p className="wa-bubble-meta">
                  {time}
                  <span className="wa-ticks" aria-hidden>
                    ✓✓
                  </span>
                </p>
              </WaMessageBubble>
            ) : (
              <p className="wa-chat-placeholder">{labels.waiting}</p>
            )}
          </div>
          <div className="wa-phone-input" aria-hidden>
            <span className="wa-input-pill">{labels.message}</span>
          </div>
        </div>
        {showToast ? (
          <div className={toastClass} aria-hidden>
            <span className="wa-notif-icon">VI</span>
            <div>
              <p className="wa-notif-title">WhatsApp</p>
              <p className="wa-notif-body">
                {contactName}: {labels.signal} {signalId}
              </p>
            </div>
          </div>
        ) : null}
      </div>
    </div>
  );
}

function IllustrativeTradeCard({asset, entry, takeProfit, direction, isSell, notice}:{asset:string;entry:string;takeProfit:string;direction:string;isSell:boolean;notice:string}) {
  return (
    <div className="wa-bubble-chart wa-bubble-chart--index" aria-hidden>
      <p className="wa-chart-title">{asset} <span className={isSell ? "wa-chart-sell" : "wa-chart-buy"}>{direction}</span></p>
      <p className="wa-chart-sub">{notice}</p>
      <p className="wa-chart-prices"><span>{entry}</span><span className="wa-chart-arrow">→</span><span>{takeProfit}</span></p>
    </div>
  );
}

function WaMessageBubble({ children }: { children: ReactNode }) {
  return (
    <div className="wa-bubble-wrap wa-bubble-wrap--in">
      <span className="wa-bubble-tail" aria-hidden />
      <div className="wa-bubble">{children}</div>
    </div>
  );
}
