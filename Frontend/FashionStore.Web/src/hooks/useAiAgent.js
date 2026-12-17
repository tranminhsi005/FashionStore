import { useContext, useEffect, useRef } from "react";
import { AiAgentContext } from "../contexts/aiAgentContextValue";

export function useAiAgent() {
  const context = useContext(AiAgentContext);
  if (!context) {
    throw new Error("useAiAgent phải được dùng bên trong AiAgentProvider.");
  }
  return context;
}

export function useAiDraft({
  mode,
  targetTypes,
  enabled = true,
  onDraft,
}) {
  const { pendingDraft, consumeDraft } = useAiAgent();
  const onDraftRef = useRef(onDraft);

  useEffect(() => {
    onDraftRef.current = onDraft;
  }, [onDraft]);

  const targetListKey = Array.isArray(targetTypes) ? targetTypes.join("|") : "";

  useEffect(() => {
    if (!enabled || !pendingDraft) return undefined;
    if (mode && pendingDraft.mode !== mode) return undefined;

    const allowed = targetListKey ? targetListKey.split("|") : [];
    if (allowed.length > 0 && !allowed.includes(pendingDraft.targetType)) {
      return undefined;
    }

    const draftSnapshot = pendingDraft;
    const status = { active: true };

    Promise.resolve().then(() => {
      if (!status.active) return;
      const accepted = onDraftRef.current?.(draftSnapshot);
      if (accepted !== false) {
        consumeDraft(draftSnapshot.id);
      }
    });

    return () => {
      status.active = false;
    };
  }, [enabled, mode, pendingDraft, targetListKey, consumeDraft]);
}
