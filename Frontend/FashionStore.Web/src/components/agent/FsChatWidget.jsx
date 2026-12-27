import { useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowRight,
  Mic,
  PanelRight,
  PictureInPicture2,
  RotateCcw,
  Send,
  X,
} from "lucide-react";
import { useAiAgent } from "../../hooks/useAiAgent";
import {
  DEFAULT_LAUNCHER_SIZE,
  clampLauncherPos,
  computeLauncherRatios,
  loadLauncherPos,
  resolveLauncherPosFromRatios,
  saveLauncherPos,
} from "../../utils/chatLauncherPosition";
import FsFoxMascot from "./FsFoxMascot";
import FsOrbCanvas from "./FsOrbCanvas";
import useVoiceRecognition from "./useVoiceRecognition";
import "./FsChatWidget.css";

const DRAG_THRESHOLD_PX = 6;

const SUGGESTIONS_STOREFRONT = [
  "Sản phẩm nào đang bán chạy và hot nhất?",
  "Shop có những mẫu áo thun nào có 3D?",
  "Mở trang thanh toán và chọn giúp mình VietQR",
];

const SUGGESTIONS_ADMIN = [
  "Doanh thu và đơn hàng tháng này thế nào?",
  "Tìm sản phẩm sắp hết hàng dưới 5 cái",
  "Mở bản nháp tạo sản phẩm mới",
];

function renderInlineFormatting(line) {
  const parts = String(line).split(/(\*\*[^*]+\*\*)/g);
  return parts.map((part, idx) => {
    if (part.startsWith("**") && part.endsWith("**") && part.length > 4) {
      return (
        <strong key={idx} className="font-semibold">
          {part.slice(2, -2)}
        </strong>
      );
    }
    return part;
  });
}

function renderSafeMessageLines(text) {
  const lines = String(text || "").split(/\r?\n/);
  return lines.map((line, idx) => (
    <p key={idx} className={idx > 0 ? "mt-1.5" : ""}>
      {renderInlineFormatting(line)}
    </p>
  ));
}

export default function FsChatWidget({ mode = "storefront" }) {
  const isAdmin = mode === "admin";
  const isDraggable = !isAdmin;
  const channel = isAdmin ? "admin" : "storefront";
  const {
    isOpen,
    setIsOpen,
    viewMode,
    setViewMode,
    conversations,
    sendingChannel,
    sendMessage,
    clearConversation,
    executeActions,
  } = useAiAgent();

  const channelMessages = conversations[channel];
  const messages = useMemo(() => channelMessages || [], [channelMessages]);
  const isSending = sendingChannel === channel;

  const [inputValue, setInputValue] = useState("");
  const [voiceOpen, setVoiceOpen] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [launcherPos, setLauncherPos] = useState(() =>
    isDraggable && typeof window !== "undefined"
      ? loadLauncherPos({
          width: window.innerWidth,
          height: window.innerHeight,
        })
      : null,
  );

  const logRef = useRef(null);
  const launcherRef = useRef(null);
  const dragStateRef = useRef(null);
  const suppressClickRef = useRef(false);
  const launcherRatiosRef = useRef(
    launcherPos
      ? { xRatio: launcherPos.xRatio, yRatio: launcherPos.yRatio }
      : null,
  );

  const {
    isSupported: speechSupported,
    voiceState,
    transcript,
    setTranscript,
    statusText,
    errorText,
    startListening,
    stopListening,
    resetVoice,
    markThinking,
  } = useVoiceRecognition();

  useEffect(() => {
    if (!isDraggable || typeof window === "undefined") return undefined;

    function handleResize() {
      const viewport = {
        width: window.innerWidth,
        height: window.innerHeight,
      };
      const el = launcherRef.current;
      const size = el
        ? {
            width: el.offsetWidth || DEFAULT_LAUNCHER_SIZE.width,
            height: el.offsetHeight || DEFAULT_LAUNCHER_SIZE.height,
          }
        : DEFAULT_LAUNCHER_SIZE;
      const ratios = launcherRatiosRef.current || loadLauncherPos(viewport, size);
      if (!ratios) return;
      const resolved = resolveLauncherPosFromRatios(ratios, viewport, size);
      setLauncherPos({
        ...resolved,
        xRatio: ratios.xRatio,
        yRatio: ratios.yRatio,
      });
    }

    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, [isDraggable]);

  useEffect(() => {
    if (!isOpen) return;
    const el = logRef.current;
    if (el) {
      el.scrollTop = el.scrollHeight;
    }
  }, [isOpen, messages, isSending]);

  useEffect(() => {
    if (!isOpen) return undefined;
    function onKeyDown(event) {
      if (event.key === "Escape") {
        if (voiceOpen) {
          resetVoice();
          setVoiceOpen(false);
        } else {
          setIsOpen(false);
        }
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isOpen, voiceOpen, resetVoice, setIsOpen]);

  async function handleSendText(customText) {
    const text = (customText ?? inputValue).trim();
    if (!text || isSending) return;
    if (customText === undefined) {
      setInputValue("");
    }
    await sendMessage(channel, text);
  }

  function handleOpenVoice() {
    setVoiceOpen(true);
    startListening();
  }

  function handleCloseVoice() {
    resetVoice();
    setVoiceOpen(false);
  }

  async function handleAnalyzeVoice() {
    const text = transcript.trim();
    if (!text || isSending) return;
    markThinking();
    handleCloseVoice();
    await sendMessage(channel, text);
  }

  function handleLauncherPointerDown(event) {
    if (!isDraggable) return;
    if (event.pointerType === "mouse" && event.button !== 0) return;
    const el = event.currentTarget;
    const rect = el.getBoundingClientRect();
    dragStateRef.current = {
      pointerId: event.pointerId,
      startX: event.clientX,
      startY: event.clientY,
      originLeft: rect.left,
      originTop: rect.top,
      width: rect.width || DEFAULT_LAUNCHER_SIZE.width,
      height: rect.height || DEFAULT_LAUNCHER_SIZE.height,
      moved: false,
    };
    suppressClickRef.current = false;
    el.setPointerCapture?.(event.pointerId);
  }

  function handleLauncherPointerMove(event) {
    const drag = dragStateRef.current;
    if (!drag || drag.pointerId !== event.pointerId) return;
    const dx = event.clientX - drag.startX;
    const dy = event.clientY - drag.startY;
    if (!drag.moved && Math.hypot(dx, dy) < DRAG_THRESHOLD_PX) return;

    if (!drag.moved) {
      drag.moved = true;
      setIsDragging(true);
    }

    const viewport = {
      width: window.innerWidth,
      height: window.innerHeight,
    };
    const size = { width: drag.width, height: drag.height };
    const nextPos = clampLauncherPos(
      { x: drag.originLeft + dx, y: drag.originTop + dy },
      viewport,
      size,
    );
    const ratios = computeLauncherRatios(nextPos, viewport, size);
    launcherRatiosRef.current = ratios;
    setLauncherPos({ ...nextPos, ...ratios });
  }

  function finishLauncherDrag(event) {
    const drag = dragStateRef.current;
    if (!drag || drag.pointerId !== event.pointerId) return;
    dragStateRef.current = null;
    event.currentTarget.releasePointerCapture?.(event.pointerId);

    if (drag.moved) {
      const viewport = {
        width: window.innerWidth,
        height: window.innerHeight,
      };
      const size = { width: drag.width, height: drag.height };
      const dx = event.clientX - drag.startX;
      const dy = event.clientY - drag.startY;
      const saved = saveLauncherPos(
        { x: drag.originLeft + dx, y: drag.originTop + dy },
        viewport,
        size,
      );
      launcherRatiosRef.current = {
        xRatio: saved.xRatio,
        yRatio: saved.yRatio,
      };
      setLauncherPos(saved);
      suppressClickRef.current = true;
      window.setTimeout(() => {
        suppressClickRef.current = false;
      }, 0);
    }

    setIsDragging(false);
  }

  function handleLauncherClick() {
    if (suppressClickRef.current) {
      suppressClickRef.current = false;
      return;
    }
    setIsOpen(true);
  }

  if (!isOpen) {
    const launcherStyle =
      isDraggable && launcherPos
        ? {
            left: `${launcherPos.x}px`,
            top: `${launcherPos.y}px`,
            right: "auto",
            bottom: "auto",
          }
        : undefined;
    const launcherClass = [
      "fs-agent-launcher",
      isDraggable ? "fs-agent-launcher--draggable" : "",
      isDragging ? "fs-agent-launcher--dragging" : "",
    ]
      .filter(Boolean)
      .join(" ");

    return (
      <button
        ref={launcherRef}
        type="button"
        draggable={false}
        onClick={handleLauncherClick}
        onPointerDown={handleLauncherPointerDown}
        onPointerMove={handleLauncherPointerMove}
        onPointerUp={finishLauncherDrag}
        onPointerCancel={finishLauncherDrag}
        style={launcherStyle}
        title={isDraggable ? "Bấm để chat hoặc kéo để di chuyển" : undefined}
        aria-label={isAdmin ? "Mở trợ lý quản trị FS" : "Mở trợ lý mua sắm FS"}
        className={launcherClass}
      >
        <FsFoxMascot
          as="span"
          size={78}
          className="fs-agent-launcher-fox"
        />
        <span className="fs-agent-launcher-pill">
          <span className="block text-xs font-bold leading-tight text-[#0f1d3d]">
            {isAdmin ? "FS Admin" : "Chat với FS"}
          </span>
          <span className="block text-[10px] leading-tight text-[#223254]/75">
            {isAdmin ? "Tra cứu & Nháp" : "Hỏi & Điều hướng"}
          </span>
        </span>
      </button>
    );
  }

  const foxMood = isSending ? "thinking" : voiceOpen ? "listening" : null;
  const suggestions = isAdmin ? SUGGESTIONS_ADMIN : SUGGESTIONS_STOREFRONT;
  const panelClass =
    viewMode === "docked"
      ? "fs-agent-panel fs-agent-panel--docked"
      : "fs-agent-panel fs-agent-panel--floating";
  const anchorLeft =
    isDraggable &&
    viewMode === "floating" &&
    launcherPos &&
    typeof window !== "undefined" &&
    launcherPos.x + DEFAULT_LAUNCHER_SIZE.width / 2 < window.innerWidth / 2;
  const panelStyle = anchorLeft ? { left: "20px", right: "auto" } : undefined;

  return (
    <section
      aria-label={isAdmin ? "Trợ lý quản trị FS Admin" : "Trợ lý mua sắm FS"}
      className={panelClass}
      style={panelStyle}
    >
      {/* HEADER */}
      <header className="fs-agent-header">
        <div className="flex min-w-0 items-center gap-2.5">
          <FsFoxMascot
            size={48}
            mood={foxMood}
            label="Cáo FS"
            className="fs-agent-header-fox"
          />
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <b className="text-base font-bold text-[#0f1d3d]">FS</b>
              {isAdmin && (
                <span className="rounded-full bg-[#0f1d3d] px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-white">
                  Admin • Bản nháp
                </span>
              )}
            </div>
            <p className="truncate text-[11px] text-[#223254]/75">
              {isAdmin
                ? "Truy vấn SELECT, điều hướng & điền sẵn"
                : "Tư vấn sản phẩm & điều hướng đặt hàng"}
            </p>
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-1">
          <button
            type="button"
            onClick={() =>
              setViewMode((prev) => (prev === "docked" ? "floating" : "docked"))
            }
            aria-label={
              viewMode === "docked"
                ? "Thu về cửa sổ nổi"
                : "Ghim cố định cạnh phải"
            }
            title={
              viewMode === "docked"
                ? "Chế độ cửa sổ nổi"
                : "Ghim cạnh phải để xem song song"
            }
            className="hidden h-8 w-8 items-center justify-center rounded-full text-[#0f1d3d]/70 transition-colors hover:bg-[#eef2fa] hover:text-[#0f1d3d] lg:inline-flex"
          >
            {viewMode === "docked" ? (
              <PictureInPicture2 size={16} aria-hidden="true" />
            ) : (
              <PanelRight size={16} aria-hidden="true" />
            )}
          </button>

          <button
            type="button"
            onClick={() => clearConversation(channel)}
            aria-label="Làm mới cuộc trò chuyện"
            title="Làm mới cuộc trò chuyện"
            className="inline-flex h-8 w-8 items-center justify-center rounded-full text-[#0f1d3d]/70 transition-colors hover:bg-[#eef2fa] hover:text-[#0f1d3d]"
          >
            <RotateCcw size={15} aria-hidden="true" />
          </button>

          <button
            type="button"
            onClick={() => setIsOpen(false)}
            aria-label="Đóng khung chat FS"
            className="inline-flex h-8 w-8 items-center justify-center rounded-full text-[#0f1d3d]/70 transition-colors hover:bg-[#eef2fa] hover:text-[#0f1d3d]"
          >
            <X size={17} aria-hidden="true" />
          </button>
        </div>
      </header>

      {/* MESSAGE LOG */}
      <div ref={logRef} className="fs-agent-log" aria-live="polite">
        {messages.map((m) => (
          <div
            key={m.id}
            className={`fs-agent-msg ${
              m.role === "user" ? "fs-agent-msg--me" : "fs-agent-msg--ai"
            }`}
          >
            <div>{renderSafeMessageLines(m.content)}</div>

            {Array.isArray(m.actions) && m.actions.length > 0 && (
              <div className="mt-2.5 flex flex-wrap gap-1.5 border-t border-[#0f1d3d]/10 pt-2">
                {m.actions.map((act, idx) => (
                  <button
                    key={`${m.id}-act-${idx}`}
                    type="button"
                    onClick={() => executeActions(channel, [act])}
                    className="inline-flex items-center gap-1 rounded-full bg-white px-2.5 py-1 text-xs font-semibold text-[#0f1d3d] shadow-xs ring-1 ring-[#0f1d3d]/12 transition-colors hover:bg-[#fa5a0f] hover:text-white"
                  >
                    <span>{act.label || "Mở trang"}</span>
                    <ArrowRight size={12} aria-hidden="true" />
                  </button>
                ))}
              </div>
            )}
          </div>
        ))}

        {messages.length <= 1 && !isSending && (
          <div className="mt-1 flex flex-wrap gap-1.5">
            {suggestions.map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => handleSendText(s)}
                className="rounded-full border border-[#d8e0f0] bg-white px-3 py-1.5 text-left text-xs font-medium text-[#0f1d3d] transition-colors hover:border-[#fa5a0f] hover:text-[#fa5a0f]"
              >
                {s}
              </button>
            ))}
          </div>
        )}

        {isSending && (
          <div className="fs-agent-msg fs-agent-msg--ai" aria-label="FS đang trả lời">
            <span className="fs-agent-dots">
              <i />
              <i />
              <i />
            </span>
          </div>
        )}
      </div>

      {/* INPUT BAR */}
      <form
        className="fs-agent-bar"
        onSubmit={(e) => {
          e.preventDefault();
          handleSendText();
        }}
      >
        <input
          value={inputValue}
          onChange={(e) => setInputValue(e.target.value)}
          placeholder="Nhắn cho FS…"
          aria-label="Tin nhắn"
          disabled={isSending}
          maxLength={1200}
          className="fs-agent-input"
        />

        <button
          type="button"
          onClick={handleOpenVoice}
          aria-label="Nói chuyện bằng giọng nói"
          title="Nói chuyện bằng giọng nói"
          disabled={isSending}
          className="fs-agent-round"
        >
          <Mic size={19} aria-hidden="true" />
        </button>

        <button
          type="submit"
          aria-label="Gửi"
          disabled={isSending || !inputValue.trim()}
          className="fs-agent-round fs-agent-round--send"
        >
          <Send size={18} aria-hidden="true" />
        </button>
      </form>

      {/* VOICE OVERLAY */}
      <section
        aria-label="Trò chuyện bằng giọng nói"
        aria-hidden={!voiceOpen}
        className={`fs-agent-voice ${voiceOpen ? "show" : ""}`}
      >
        <textarea
          value={transcript}
          onChange={(e) => setTranscript(e.target.value)}
          placeholder={
            speechSupported
              ? "Đang nghe bạn nói… (bạn cũng có thể sửa lại chữ tại đây)"
              : "Trình duyệt chưa hỗ trợ thu âm trực tiếp — hãy nhập nội dung hoặc dùng Chrome/Edge"
          }
          aria-label="Nội dung giọng nói"
          className="fs-agent-voice-box"
        />

        <FsOrbCanvas
          voiceState={voiceState}
          onClick={() => {
            if (voiceState === "listen") {
              stopListening();
            } else if (voiceState === "idle") {
              startListening();
            }
          }}
          ariaLabel="Dừng hoặc nói lại"
        />

        <p className="text-center text-sm text-white/90" aria-live="polite">
          {errorText || statusText || "Chạm quả cầu để nói"}
        </p>

        <div className="fs-agent-voice-acts">
          <button type="button" onClick={handleCloseVoice}>
            Hủy
          </button>
          <button
            type="button"
            onClick={handleAnalyzeVoice}
            disabled={!transcript.trim() || isSending}
            className="fs-agent-voice-go"
          >
            Phân tích
          </button>
        </div>
      </section>
    </section>
  );
}
