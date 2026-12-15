"use client";
import { useState } from "react";
import { calendarFile, releaseLink, scheduled } from "@/lib/release-share";

export function ReleaseShare({ name, day, path }: { name: string; day: string | null; path: string }) {
  const [note, setNote] = useState("");
  const url = releaseLink(path, "share");
  async function share() {
    setNote("");
    if (navigator.share) {
      try { await navigator.share({ title: name, text: name + " release date and store prices", url }); return; }
      catch (e) { if ((e as Error)?.name === "AbortError") return; }
    }
    try { await navigator.clipboard.writeText(url); setNote("Link copied"); }
    catch { setNote("Copy this link"); }
  }
  function download() {
    if (!day) return;
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([calendarFile(name, day, path)], { type: "text/calendar;charset=utf-8" }));
    a.download = "release-" + day + ".ics";
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 30000);
  }
  return <div className="ce-share">
    {scheduled(day) && <button type="button" onClick={download}>Add to calendar (.ics)</button>}
    <button type="button" onClick={share}>Share release</button>
    <span role="status">{note}</span>
    {note === "Copy this link" && <input readOnly value={url} aria-label="Release link" onFocus={e => e.currentTarget.select()} />}
  </div>;
}
