import { useCallback, useEffect, useRef, useState } from "react";

function getSpeechRecognitionCtor() {
  if (typeof window === "undefined") return null;
  return window.SpeechRecognition || window.webkitSpeechRecognition || null;
}

function mapSpeechError(code) {
  switch (code) {
    case "not-allowed":
    case "service-not-allowed":
      return "Bạn chưa cấp quyền sử dụng micro cho trình duyệt.";
    case "audio-capture":
      return "Không tìm thấy thiết bị micro khả dụng.";
    case "no-speech":
      return "Chưa nghe rõ giọng nói. Chạm quả cầu để nói lại nhé.";
    case "network":
      return "Lỗi mạng khi nhận dạng giọng nói. Bạn thử kiểm tra kết nối hoặc nhập chữ.";
    default:
      return "Không thể tiếp tục thu âm giọng nói. Bạn có thể chạm quả cầu để thử lại.";
  }
}

export default function useVoiceRecognition() {
  const recognitionRef = useRef(null);
  const manualStopRef = useRef(false);
  const finalTranscriptRef = useRef("");

  const [isSupported] = useState(() => Boolean(getSpeechRecognitionCtor()));
  const [voiceState, setVoiceState] = useState("idle"); // idle | listen | think
  const [transcript, setTranscript] = useState("");
  const [statusText, setStatusText] = useState("");
  const [errorText, setErrorText] = useState("");

  const cleanupRecognition = useCallback(() => {
    const rec = recognitionRef.current;
    if (rec) {
      rec.onresult = null;
      rec.onerror = null;
      rec.onend = null;
      try {
        rec.stop();
      } catch {
        // Ignore already stopped
      }
      recognitionRef.current = null;
    }
  }, []);

  useEffect(() => cleanupRecognition, [cleanupRecognition]);

  const stopListening = useCallback(() => {
    manualStopRef.current = true;
    cleanupRecognition();
    setVoiceState("idle");
    setStatusText("Đã nghe xong. Chạm quả cầu để nói lại");
  }, [cleanupRecognition]);

  const resetVoice = useCallback(() => {
    manualStopRef.current = true;
    cleanupRecognition();
    finalTranscriptRef.current = "";
    setVoiceState("idle");
    setTranscript("");
    setStatusText("");
    setErrorText("");
  }, [cleanupRecognition]);

  const startListening = useCallback(() => {
    const SpeechCtor = getSpeechRecognitionCtor();
    if (!SpeechCtor) {
      setVoiceState("idle");
      setErrorText(
        "Trình duyệt này chưa hỗ trợ Web Speech API (nên dùng Chrome hoặc Edge), bạn vui lòng nhập tin nhắn nhé.",
      );
      setStatusText("Trình duyệt chưa hỗ trợ thu âm giọng nói");
      return;
    }

    cleanupRecognition();
    manualStopRef.current = false;
    finalTranscriptRef.current = "";
    setTranscript("");
    setErrorText("");
    setVoiceState("listen");
    setStatusText("Đang nghe bạn nói (tiếng Việt)…");

    const recognition = new SpeechCtor();
    recognition.lang = "vi-VN";
    recognition.continuous = true;
    recognition.interimResults = true;
    recognition.maxAlternatives = 1;

    recognition.onresult = (event) => {
      let interim = "";
      let committed = finalTranscriptRef.current;

      for (let i = event.resultIndex; i < event.results.length; i += 1) {
        const result = event.results[i];
        const text = result[0]?.transcript || "";
        if (result.isFinal) {
          committed = `${committed} ${text}`.trim();
        } else {
          interim = `${interim} ${text}`.trim();
        }
      }

      finalTranscriptRef.current = committed;
      const combined = `${committed} ${interim}`.trim();
      setTranscript(combined);
    };

    recognition.onerror = (event) => {
      setErrorText(mapSpeechError(event.error));
      setVoiceState("idle");
      setStatusText("Chạm quả cầu để nói lại");
    };

    recognition.onend = () => {
      recognitionRef.current = null;
      if (!manualStopRef.current) {
        setVoiceState((prev) => (prev === "think" ? "think" : "idle"));
        setStatusText("Đã nghe xong. Chạm quả cầu để nói lại hoặc bấm Phân tích");
      }
    };

    recognitionRef.current = recognition;
    try {
      recognition.start();
    } catch {
      setErrorText("Không thể khởi động micro lúc này.");
      setVoiceState("idle");
      setStatusText("Chạm quả cầu để thử lại");
    }
  }, [cleanupRecognition]);

  const markThinking = useCallback(() => {
    manualStopRef.current = true;
    cleanupRecognition();
    setVoiceState("think");
    setStatusText("FS đang phân tích yêu cầu…");
  }, [cleanupRecognition]);

  return {
    isSupported,
    voiceState,
    transcript,
    setTranscript,
    statusText,
    errorText,
    startListening,
    stopListening,
    resetVoice,
    markThinking,
  };
}
