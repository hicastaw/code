// Design boundary class: frontend.views.VoiceSearchView
// Nút và logic nhận dạng giọng nói tiếng Việt (Web Speech API) tích hợp trên thanh tìm kiếm.
import { useEffect, useRef } from "react";
import IconButton from "@mui/material/IconButton";
import Tooltip from "@mui/material/Tooltip";
import Mic from "@mui/icons-material/MicNone";
import Stop from "@mui/icons-material/Stop";
import { useToast } from "../lib/state";
import { tokens } from "../lib/theme";

interface RecognitionLike {
  lang: string;
  interimResults: boolean;
  continuous: boolean;
  onresult: ((e: { results: ArrayLike<ArrayLike<{ transcript: string }> & { isFinal: boolean }> }) => void) | null;
  onend: (() => void) | null;
  onerror: ((e: { error: string }) => void) | null;
  start: () => void;
  stop: () => void;
}

function createRecognition(): RecognitionLike | null {
  const w = window as unknown as { SpeechRecognition?: new () => RecognitionLike; webkitSpeechRecognition?: new () => RecognitionLike };
  const C = w.SpeechRecognition ?? w.webkitSpeechRecognition;
  return C ? new C() : null;
}

export interface VoiceSearchViewProps {
  listening: boolean;
  stopTrigger?: number;
  onListeningChange: (listening: boolean) => void;
  onStart: () => void;
  onTranscript: (text: string) => void;
  onUnsupported: () => void;
}

export default function VoiceSearchView({
  listening,
  stopTrigger = 0,
  onListeningChange,
  onStart,
  onTranscript,
  onUnsupported,
}: VoiceSearchViewProps) {
  const toast = useToast();
  const recRef = useRef<RecognitionLike | null>(null);

  useEffect(() => () => recRef.current?.stop(), []);

  useEffect(() => {
    if (stopTrigger > 0) {
      recRef.current?.stop();
      onListeningChange(false);
    }
  }, [stopTrigger, onListeningChange]);

  const startListening = () => {
    const rec = createRecognition();
    if (!rec) {
      toast.show("Trình duyệt này chưa hỗ trợ nhận giọng nói. Hãy dùng Chrome hoặc Edge, hoặc nhập bằng chữ.", "info");
      onUnsupported();
      return;
    }
    recRef.current?.stop();
    rec.lang = "vi-VN";
    rec.interimResults = true;
    rec.continuous = false;
    let finalText = "";
    rec.onresult = (e) => {
      let s = "";
      for (let i = 0; i < e.results.length; i++) s += e.results[i][0].transcript;
      finalText = s;
      onTranscript(s);
    };
    rec.onerror = (e) => {
      onListeningChange(false);
      toast.show(
        e.error === "not-allowed"
          ? "Nova chưa được cấp quyền dùng micro. Hãy cho phép micro trong trình duyệt."
          : e.error === "no-speech"
          ? "Không nghe thấy giọng nói. Bạn thử nói lại nhé."
          : "Không nhận được giọng nói. Bạn thử lại hoặc nhập bằng chữ.",
        "warning",
      );
    };
    rec.onend = () => {
      onListeningChange(false);
      if (finalText.trim()) onTranscript(finalText.trim());
    };
    recRef.current = rec;
    onTranscript("");
    onListeningChange(true);
    try {
      rec.start();
    } catch {
      onListeningChange(false);
    }
  };

  const stopListening = () => {
    recRef.current?.stop();
    onListeningChange(false);
  };

  const onMic = () => {
    if (listening) {
      stopListening();
      return;
    }
    onStart();
    startListening();
  };

  const tool = { width: 36, height: 36, flex: "none", color: tokens.ink, "&:hover": { background: tokens.stone } };

  return (
    <Tooltip title={listening ? "Dừng nghe" : "Tìm bằng giọng nói"}>
      <IconButton
        onClick={onMic}
        aria-label={listening ? "Dừng nghe" : "Tìm bằng giọng nói"}
        aria-pressed={listening}
        sx={{ ...tool, ...(listening ? { color: tokens.white, background: tokens.error, "&:hover": { background: tokens.error } } : {}) }}
      >
        {listening ? <Stop sx={{ fontSize: 20 }} /> : <Mic sx={{ fontSize: 22 }} />}
      </IconButton>
    </Tooltip>
  );
}
