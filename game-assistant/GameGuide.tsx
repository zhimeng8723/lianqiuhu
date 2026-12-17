"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { KeyboardEvent, PointerEvent } from "react";
import UiIcon from "@playloop/components/UiIcon";
import { AudioRecovery, SoundToggle } from "@playloop/components/AudioProvider";
import type { PlayerGame } from "@playloop/components/GamePlayerProvider";
import "@playloop/components/game-guide.css";
import "./guide.css";
import { assistantPointerDelta } from "./coordinates.js";

function Unavailable() {
  return <svg className="game-guide-unavailable" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
    <circle cx="12" cy="12" r="9" /><path d="M5.6 5.6 18.4 18.4" />
  </svg>;
}

export default function GameGuide({ game, open, onClose, onStow, onExit }: {
  game: PlayerGame & { exitLabel?: string; guide: string[][] };
  open: boolean; onClose: () => void; onStow: () => void; onExit?: () => void;
}) {
  const [present, setPresent] = useState(open);
  const layerRef = useRef<HTMLDivElement>(null);
  const panelRef = useRef<HTMLElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const drag = useRef<{ id: number; x: number; y: number; side: boolean; distance: number } | null>(null);
  const cancelGuideInteraction = useCallback(() => {
    const current = drag.current;
    drag.current = null;
    const handle = panelRef.current?.querySelector<HTMLButtonElement>(".game-guide-handle");
    if (current && handle?.hasPointerCapture(current.id)) handle.releasePointerCapture(current.id);
    panelRef.current?.style.removeProperty("--guide-drag-x"); panelRef.current?.style.removeProperty("--guide-drag-y");
    if (layerRef.current) layerRef.current.dataset.interacting = "false";
  }, []);
  useEffect(() => { if (!open) cancelGuideInteraction(); }, [open, cancelGuideInteraction]);
  useEffect(() => {
    const hidden = () => { if (document.hidden) cancelGuideInteraction(); };
    window.addEventListener("blur", cancelGuideInteraction);
    window.addEventListener("resize", cancelGuideInteraction);
    document.addEventListener("visibilitychange", hidden);
    return () => {
      window.removeEventListener("blur", cancelGuideInteraction);
      window.removeEventListener("resize", cancelGuideInteraction);
      document.removeEventListener("visibilitychange", hidden);
    };
  }, [cancelGuideInteraction]);
  useEffect(() => {
    if (open) {
      setPresent(true);
      const frame = requestAnimationFrame(() => closeRef.current?.focus({ preventScroll: true }));
      return () => cancelAnimationFrame(frame);
    }
    const timer = window.setTimeout(() => setPresent(false), 220);
    return () => window.clearTimeout(timer);
  }, [open]);

  const handleKeys = (event: KeyboardEvent<HTMLElement>) => {
    if (!open) return;
    if (event.target instanceof Element && event.target.closest("dialog[open]")) return;
    if (event.nativeEvent.isComposing) { event.stopPropagation(); return; }
    if (event.key === "Escape") { event.preventDefault(); event.stopPropagation(); onStow(); return; }
    if (event.key !== "Tab") return;
    const controls = Array.from(panelRef.current?.querySelectorAll<HTMLElement>("button:not(:disabled):not([tabindex='-1']), input:not(:disabled), textarea:not(:disabled), summary, a[href], [tabindex='0']") ?? []).filter((element) => element.getClientRects().length);
    const first = controls[0], last = controls.at(-1);
    if (!first || !last) return;
    event.stopPropagation();
    const active = (panelRef.current?.getRootNode() as Document | ShadowRoot).activeElement;
    if (event.shiftKey && (active === first || !panelRef.current?.contains(active))) { event.preventDefault(); last.focus(); }
    else if (!event.shiftKey && (active === last || !panelRef.current?.contains(active))) { event.preventDefault(); first.focus(); }
  };
  const endDrag = (event: PointerEvent<HTMLButtonElement>, cancelled = false) => {
    const current = drag.current;
    if (current?.id !== event.pointerId) return;
    drag.current = null;
    if (layerRef.current) layerRef.current.dataset.interacting = "false";
    panelRef.current?.style.removeProperty("--guide-drag-x"); panelRef.current?.style.removeProperty("--guide-drag-y");
    if (event.currentTarget.hasPointerCapture(event.pointerId)) event.currentTarget.releasePointerCapture(event.pointerId);
    if (!cancelled && current.distance > 60) onStow();
  };

  return <div ref={layerRef} className="game-guide-layer" hidden={!present} inert={!open} aria-hidden={!open || undefined} data-state={open ? "open" : "closing"}>
    <div className="game-guide-backdrop" aria-hidden="true" />
    {/* eslint-disable-next-line jsx-a11y/no-noninteractive-element-interactions -- This dialog handles Escape and traps keyboard focus. */}
    <section ref={panelRef} className="game-guide-window" role="dialog" tabIndex={-1} aria-labelledby="game-guide-title" onKeyDown={handleKeys}>
      <button type="button" className="game-guide-handle" aria-label="拖动收起助手" tabIndex={-1}
        onPointerDown={(event) => {
          const layer = layerRef.current;
          if (!layer || !event.isPrimary || event.button !== 0) return;
          const side = layer.clientWidth >= layer.clientHeight && layer.clientHeight <= 600;
          drag.current = { id: event.pointerId, x: event.clientX, y: event.clientY, side, distance: 0 };
          layer.dataset.interacting = "true";
          event.currentTarget.setPointerCapture(event.pointerId);
        }}
        onPointerMove={(event) => { const current = drag.current; if (current?.id !== event.pointerId) return; const [dx, dy] = assistantPointerDelta(event.currentTarget, event.clientX - current.x, event.clientY - current.y); current.distance = Math.max(0, current.side ? dx : dy); panelRef.current?.style.setProperty(current.side ? "--guide-drag-x" : "--guide-drag-y", `${current.distance}px`); }}
        onPointerUp={(event) => endDrag(event)} onPointerCancel={(event) => endDrag(event, true)} onLostPointerCapture={(event) => endDrag(event, true)}><span /></button>
      <header className="game-guide-header"><span className="game-guide-avatar" aria-hidden="true"><span className="game-assistant-gamepad"><i /><b /><em /></span></span><div><h2 id="game-guide-title">你的游戏搭子</h2><p>陪你玩 · {game.title}</p></div>{game.showSoundToggle !== false && <SoundToggle />}<button ref={closeRef} type="button" onClick={onClose} aria-label="收起游戏助手" title="收起"><UiIcon name="close" size={20} /></button></header>
      {open && <AudioRecovery />}
      <div className="game-guide-tabbar">
        <div className="game-guide-tabs" role="tablist" aria-label="助手内容">
          <button type="button" id="game-guide-tab-home" role="tab" aria-selected="true" aria-controls="game-guide-panel-home">快捷助手</button>
          <button type="button" id="game-guide-tab-chat" role="tab" aria-selected="false" disabled title="对话记录待开放">
            <Unavailable />对话记录<span>待开放</span>
          </button>
        </div>
      </div>
      <div className="game-guide-body">
        <div id="game-guide-panel-home" role="tabpanel" aria-labelledby="game-guide-tab-home">
          <section className="game-guide-instructions" aria-label="玩法说明">
            <h3><UiIcon name="sparkle" size={20} />玩法说明</h3>
            <p>{game.guide[0][2]}</p>
          </section>
          <button type="button" className="game-guide-remix" disabled title="AI 改游戏功能待开放">
            <Unavailable />AI 改游戏 <span>待开放</span>
          </button>
          <div className="game-guide-quick-actions">
            {onExit && <button type="button" onClick={onExit}><UiIcon name="home" size={22} />{game.exitLabel ?? "返回大厅"}</button>}
            <button type="button" onClick={onStow}><UiIcon name="chevron" size={22} />收纳助手</button>
          </div>
        </div>
      </div>
      <footer className="game-guide-footer">
        <div className="game-guide-composer" role="group" aria-label="语音和文字对话待开放" title="语音和文字对话待开放">
          <button type="button" className="game-guide-talk" disabled aria-label="语音输入待开放">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeLinecap="round" strokeWidth="1.8" aria-hidden="true">
              <path d="M9 5a3 3 0 0 1 6 0v5M9 9v3a3 3 0 0 0 5 2m-9-4v2a7 7 0 0 0 12 5m2-4v-3m-7 9v3m-4 0h8M3 3l18 18" />
            </svg>
          </button>
          <input disabled aria-label="输入消息" placeholder="语音和文字对话待开放" />
          <button type="button" className="game-guide-send" disabled aria-label="发送消息"><UiIcon name="send" size={22} /></button>
        </div>
      </footer>
    </section>
  </div>;
}
