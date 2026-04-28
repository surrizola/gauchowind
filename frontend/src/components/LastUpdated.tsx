export function LastUpdated({ cachedAt }: { cachedAt: string }) {
  const cached = new Date(cachedAt);
  const diff = Math.round((Date.now() - cached.getTime()) / 60000);

  let text: string;
  let color = "var(--text-muted)";

  if (diff < 1) {
    text = "Actualizado recien";
  } else if (diff < 60) {
    text = `Actualizado hace ${diff} min`;
  } else {
    text = `Actualizado hace ${Math.floor(diff / 60)}h`;
  }

  if (diff > 30) color = "var(--accent-orange)";
  if (diff > 60) color = "#ef4444";

  return (
    <div style={{ textAlign: "center", fontSize: 11, color, marginTop: 14 }}>
      {text}
    </div>
  );
}
