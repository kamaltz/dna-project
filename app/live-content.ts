"use client";
import { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import type { SectionData } from "./lib/sections";
import type { Service, Work } from "./lib/services";

type Draft =
  | { type: "about" | "contact"; data: SectionData }
  | { type: "work"; data: Work }
  | { type: "service"; data: Service };

export function published(type: Draft["type"]) {
  if (!window.BroadcastChannel) return;
  const bus = new BroadcastChannel("dna-published");
  bus.postMessage(type);
  bus.close();
}

// The editor and its preview share a random channel. No draft is persisted.
export function usePreviewLink(draft: Draft, channelId?: string) {
  const [id, setId] = useState("");
  const latest = useRef(draft);
  const channel = useRef<BroadcastChannel | null>(null);
  useEffect(() => {
    if (!window.BroadcastChannel || !crypto.randomUUID) return;
    const key = channelId || crypto.randomUUID();
    const tab = new BroadcastChannel("dna-preview-" + key);
    channel.current = tab;
    setId(key);
    tab.onmessage = ({ data }) => {
      if (data === "ready") tab.postMessage(latest.current);
    };
    return () => {
      tab.postMessage(null);
      tab.close();
      channel.current = null;
    };
  }, [channelId]);
  useEffect(() => {
    latest.current = draft;
    const timer = setTimeout(() => channel.current?.postMessage(draft), 100);
    return () => clearTimeout(timer);
  }, [draft]);
  const path = draft.type === "service" ? "/jasa" : "/";
  const anchor = {
    service: "catalog",
    work: "karya",
    about: "profil",
    contact: "contact",
  }[draft.type];
  return id ? path + "?dnaPreview=" + id + "#" + anchor : "";
}

export function useLiveContent(catalog = false) {
  const router = useRouter();
  const [draft, setDraft] = useState<Draft | null>(null);
  useEffect(() => {
    if (!window.BroadcastChannel) return;
    const saved = new BroadcastChannel("dna-published");
    saved.onmessage = ({ data }) => {
      if ((data === "service") === catalog) router.refresh();
    };
    const id = new URLSearchParams(location.search).get("dnaPreview");
    const preview = id ? new BroadcastChannel("dna-preview-" + id) : null;
    if (preview) {
      preview.onmessage = ({ data }) => setDraft(data);
      preview.postMessage("ready");
    }
    return () => {
      saved.close();
      preview?.close();
    };
  }, [router, catalog]);
  return draft;
}
