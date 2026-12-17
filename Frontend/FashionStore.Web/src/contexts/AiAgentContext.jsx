import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { AiAgentContext } from "./aiAgentContextValue";
import { useAuth } from "./AuthContext";
import {
  guiTinNhanAdmin,
  guiTinNhanStorefront,
} from "../services/aiAgentService";
import { layThongBaoLoi } from "../utils/apiError";

const STORAGE_CONVERSATIONS_KEY = "fs_ai_conversations_v1";
const STORAGE_VIEW_MODE_KEY = "fs_ai_view_mode_v1";

function taoLoiChao(mode) {
  if (mode === "admin") {
    return {
      id: "welcome-admin",
      role: "assistant",
      content:
        "Xin chào Admin! Mình là FS Admin. Bạn có thể nhắn hoặc nói để tra cứu số liệu, SELECT báo cáo, điều hướng trang hoặc điền sẵn bản nháp ở mọi biểu mẫu quản trị (mình sẽ không tự lưu hay xóa dữ liệu).",
      actions: [],
      timestamp: new Date().toISOString(),
    };
  }

  return {
    id: "welcome-storefront",
    role: "assistant",
    content:
      "Xin chào! Mình là FS. Bạn có thể nhắn tin hoặc bấm micro để hỏi sản phẩm bán chạy, giá, màu, size hoặc nhờ mình mở trang sản phẩm, giỏ hàng, địa chỉ và thanh toán giúp bạn.",
    actions: [],
    timestamp: new Date().toISOString(),
  };
}

function taoHoiThoaiMacDinh() {
  return {
    storefront: [taoLoiChao("storefront")],
    admin: [taoLoiChao("admin")],
  };
}

function docHoiThoaiTuSession() {
  try {
    const raw = sessionStorage.getItem(STORAGE_CONVERSATIONS_KEY);
    if (!raw) return taoHoiThoaiMacDinh();
    const parsed = JSON.parse(raw);
    return {
      storefront:
        Array.isArray(parsed?.storefront) && parsed.storefront.length > 0
          ? parsed.storefront
          : [taoLoiChao("storefront")],
      admin:
        Array.isArray(parsed?.admin) && parsed.admin.length > 0
          ? parsed.admin
          : [taoLoiChao("admin")],
    };
  } catch {
    return taoHoiThoaiMacDinh();
  }
}

function docViewModeTuSession() {
  try {
    const saved = sessionStorage.getItem(STORAGE_VIEW_MODE_KEY);
    return saved === "docked" ? "docked" : "floating";
  } catch {
    return "floating";
  }
}

function taoId() {
  if (typeof crypto !== "undefined" && crypto.randomUUID) {
    return crypto.randomUUID();
  }
  return `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

function laRouteHopLe(mode, route) {
  if (typeof route !== "string") return false;
  const trimmed = route.trim();
  if (!trimmed.startsWith("/")) return false;
  if (trimmed.includes("://") || trimmed.toLowerCase().startsWith("javascript:")) {
    return false;
  }
  if (mode === "admin") {
    return trimmed === "/admin-preview" || trimmed.startsWith("/admin-preview/");
  }
  return !trimmed.startsWith("/admin-preview");
}

export function AiAgentProvider({ children }) {
  const navigate = useNavigate();
  const location = useLocation();
  const { nguoiDung } = useAuth();
  const currentUserId = nguoiDung?.id || null;
  const prevUserIdRef = useRef(currentUserId);

  const [isOpen, setIsOpen] = useState(false);
  const [viewMode, setViewMode] = useState(docViewModeTuSession);
  const [conversations, setConversations] = useState(docHoiThoaiTuSession);
  const [sendingChannel, setSendingChannel] = useState(null);
  const [errorByChannel, setErrorByChannel] = useState({
    storefront: "",
    admin: "",
  });
  const [pendingDraft, setPendingDraft] = useState(null);

  useEffect(() => {
    try {
      sessionStorage.setItem(
        STORAGE_CONVERSATIONS_KEY,
        JSON.stringify({
          storefront: conversations.storefront.slice(-24),
          admin: conversations.admin.slice(-24),
        }),
      );
    } catch {
      // Ignore storage quota issues
    }
  }, [conversations]);

  useEffect(() => {
    try {
      sessionStorage.setItem(STORAGE_VIEW_MODE_KEY, viewMode);
    } catch {
      // Ignore storage errors
    }
  }, [viewMode]);

  useEffect(() => {
    if (prevUserIdRef.current !== currentUserId) {
      prevUserIdRef.current = currentUserId;
      Promise.resolve().then(() => {
        setConversations(taoHoiThoaiMacDinh());
        setPendingDraft(null);
        setErrorByChannel({ storefront: "", admin: "" });
      });
    }
  }, [currentUserId]);

  const executeActions = useCallback(
    (mode, actions) => {
      if (!Array.isArray(actions) || actions.length === 0) return;

      const validActions = actions.filter((a) => laRouteHopLe(mode, a?.route));
      if (validActions.length === 0) return;

      const primary =
        validActions.find((a) => a.type === "prefill_draft") ||
        validActions.find((a) => a.type === "apply_filter") ||
        validActions[validActions.length - 1];

      if (primary.targetType) {
        setPendingDraft({
          id: taoId(),
          mode,
          targetType: primary.targetType,
          route: primary.route,
          payload: primary.payload || {},
          summary: primary.summary || primary.label || "",
          label: primary.label || "",
          createdAt: Date.now(),
        });
      } else {
        setPendingDraft(null);
      }

      const currentFull = `${location.pathname}${location.search}`;
      if (primary.route && primary.route !== currentFull) {
        navigate(primary.route);
      }
    },
    [location.pathname, location.search, navigate],
  );

  const consumeDraft = useCallback((draftId) => {
    setPendingDraft((current) => {
      if (!current) return null;
      if (!draftId || current.id === draftId) return null;
      return current;
    });
  }, []);

  const clearDraft = useCallback(() => {
    setPendingDraft(null);
  }, []);

  const clearConversation = useCallback((mode) => {
    const channel = mode === "admin" ? "admin" : "storefront";
    setConversations((prev) => ({
      ...prev,
      [channel]: [taoLoiChao(channel)],
    }));
    setErrorByChannel((prev) => ({ ...prev, [channel]: "" }));
  }, []);

  const sendMessage = useCallback(
    async (mode, rawText) => {
      const channel = mode === "admin" ? "admin" : "storefront";
      const text = String(rawText || "").trim();
      if (!text || sendingChannel === channel) return false;

      const userMsg = {
        id: taoId(),
        role: "user",
        content: text,
        actions: [],
        timestamp: new Date().toISOString(),
      };

      const historyPayload = (conversations[channel] || [])
        .filter((m) => m.id !== "welcome-storefront" && m.id !== "welcome-admin")
        .slice(-10)
        .map((m) => ({
          role: m.role === "assistant" ? "assistant" : "user",
          content: m.content,
        }));

      setConversations((prev) => ({
        ...prev,
        [channel]: [...prev[channel], userMsg],
      }));
      setErrorByChannel((prev) => ({ ...prev, [channel]: "" }));
      setSendingChannel(channel);

      try {
        const currentRoute = `${location.pathname}${location.search}`;
        const data =
          channel === "admin"
            ? await guiTinNhanAdmin({
                message: text,
                history: historyPayload,
                currentRoute,
              })
            : await guiTinNhanStorefront({
                message: text,
                history: historyPayload,
                currentRoute,
              });

        const validActions = Array.isArray(data?.actions)
          ? data.actions.filter((a) => laRouteHopLe(channel, a?.route))
          : [];

        const aiMsg = {
          id: taoId(),
          role: "assistant",
          content:
            data?.reply ||
            "Mình đã xử lý xong yêu cầu của bạn rồi nhé.",
          actions: validActions,
          timestamp: data?.timestamp || new Date().toISOString(),
          usedCachedPopularData: Boolean(data?.usedCachedPopularData),
        };

        setConversations((prev) => ({
          ...prev,
          [channel]: [...prev[channel], aiMsg],
        }));

        if (validActions.length > 0) {
          executeActions(channel, validActions);
        }

        return true;
      } catch (error) {
        const message = layThongBaoLoi(error);
        setErrorByChannel((prev) => ({ ...prev, [channel]: message }));
        setConversations((prev) => ({
          ...prev,
          [channel]: [
            ...prev[channel],
            {
              id: taoId(),
              role: "assistant",
              content: `Xin lỗi, hiện có trục trặc nhỏ: ${message}`,
              actions: [],
              isError: true,
              timestamp: new Date().toISOString(),
            },
          ],
        }));
        return false;
      } finally {
        setSendingChannel(null);
      }
    },
    [
      conversations,
      executeActions,
      location.pathname,
      location.search,
      sendingChannel,
    ],
  );

  const value = useMemo(
    () => ({
      isOpen,
      setIsOpen,
      viewMode,
      setViewMode,
      conversations,
      sendingChannel,
      errorByChannel,
      pendingDraft,
      sendMessage,
      clearConversation,
      executeActions,
      consumeDraft,
      clearDraft,
    }),
    [
      isOpen,
      viewMode,
      conversations,
      sendingChannel,
      errorByChannel,
      pendingDraft,
      sendMessage,
      clearConversation,
      executeActions,
      consumeDraft,
      clearDraft,
    ],
  );

  return (
    <AiAgentContext.Provider value={value}>{children}</AiAgentContext.Provider>
  );
}
