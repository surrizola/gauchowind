import { useState } from "react";

export function LastUpdated({
  cachedAt,
  offline = false,
}: {
  cachedAt: string;
  offline?: boolean;
}) {
  const [now] = useState(() => Date.now());
  const cached = new Date(cachedAt);
  const diff = Math.round((now - cached.getTime()) / 60000);

  let text: string;

  if (diff < 1) {
    text = "actualizado recién";
  } else if (diff < 60) {
    text = `actualizado ${diff} min`;
  } else {
    text = `actualizado ${Math.floor(diff / 60)} h`;
  }

  return (
    <div className={`live-status${offline ? " is-offline" : ""}`}>
      <span className="live-dot" aria-hidden="true" />
      <strong>{offline ? "Guardado" : "En vivo"}</strong>
      <span aria-hidden="true">·</span>
      <span>{text}</span>
    </div>
  );
}
