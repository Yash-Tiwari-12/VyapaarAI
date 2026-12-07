import React, { useEffect, useRef, useState } from "react";
import { Mic, MicOff, Send, X } from "lucide-react";
import { useStore } from "../context/StoreContext";
import { parseVoiceCommand } from "../utils/storeLogic";

interface SpeechRecognitionInstance {
  lang: string;
  interimResults: boolean;
  maxAlternatives: number;
  onresult: ((event: SpeechRecognitionResultEvent) => void) | null;
  onerror: ((event: { error: string }) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
}

interface SpeechRecognitionResultEvent {
  results: {
    [index: number]: {
      [index: number]: { transcript: string };
    };
  };
}

const EXAMPLE_COMMANDS = [
  "Naya product add karo",
  "Aaj ki bikri kitni hui?",
  "Mujhe bill banana hai",
  "Kaunsa maal khatam hone wala hai?",
  "Aaj ka munafa batao",
  "10 packet biscuit stock mein jodo",
];

export const VoiceAssistantModal: React.FC = () => {
  const {
    state,
    showVoiceModal,
    setShowVoiceModal,
    setActiveTab,
    setAurBhiTab,
    setShowAddProductModal,
    setShowPhotoEntryModal,
    adjustStock,
    notify,
  } = useStore();

  const [listening, setListening] = useState(false);
  const [textInput, setTextInput] = useState("");
  const [transcript, setTranscript] = useState("");
  const [reply, setReply] = useState<string | null>(null);
  const [micError, setMicError] = useState<string | null>(null);
  const recognitionRef = useRef<SpeechRecognitionInstance | null>(null);

  useEffect(() => {
    return () => {
      recognitionRef.current?.stop();
    };
  }, []);

  if (!showVoiceModal) return null;

  const executeCommand = (cmdText: string) => {
    const clean = cmdText.trim();
    if (!clean) return;
    setTranscript(clean);
    const action = parseVoiceCommand(clean, state);
    setReply(action.message);

    if (action.type === "open_add_product") {
      setTimeout(() => {
        setShowVoiceModal(false);
        setActiveTab("stock");
        setShowAddProductModal(true);
      }, 650);
      return;
    }

    if (action.type === "open_photo_entry") {
      setTimeout(() => {
        setShowVoiceModal(false);
        setShowPhotoEntryModal(true);
      }, 650);
      return;
    }

    if (action.type === "add_stock" && action.productName && action.qtyDelta) {
      const prod = state.products.find((p) => p.name === action.productName);
      if (prod) {
        adjustStock(prod.id, action.qtyDelta);
        notify(action.message);
      }
      return;
    }

    if (action.type === "navigate" && action.targetTab) {
      const targetTab = action.targetTab;
      const targetSub = action.targetAurBhiTab;
      setTimeout(() => {
        setShowVoiceModal(false);
        if (targetSub) setAurBhiTab(targetSub);
        setActiveTab(targetTab);
      }, 650);
      return;
    }

    if (action.type === "ask_ai") {
      setReply(
        "Iska jawab AI Sahayak se lene ke liye AI Sahayak screen khol raha hoon..."
      );
      setTimeout(() => {
        setShowVoiceModal(false);
        setActiveTab("ai");
      }, 750);
    }
  };

  const toggleListening = () => {
    setMicError(null);
    if (listening) {
      recognitionRef.current?.stop();
      setListening(false);
      return;
    }

    const win = window as unknown as {
      SpeechRecognition?: new () => SpeechRecognitionInstance;
      webkitSpeechRecognition?: new () => SpeechRecognitionInstance;
    };
    const SpeechRec = win.SpeechRecognition || win.webkitSpeechRecognition;

    if (!SpeechRec) {
      setMicError(
        "Aapke browser mein voice mic support nahi hai. Neeche likhkar command bhejein."
      );
      return;
    }

    try {
      const rec = new SpeechRec();
      rec.lang = state.language === "english" ? "en-IN" : "hi-IN";
      rec.interimResults = false;
      rec.maxAlternatives = 1;

      rec.onresult = (event: SpeechRecognitionResultEvent) => {
        const spoken = event.results?.[0]?.[0]?.transcript || "";
        setListening(false);
        if (spoken) {
          executeCommand(spoken);
        }
      };

      rec.onerror = (ev: { error: string }) => {
        setListening(false);
        if (ev.error === "not-allowed" || ev.error === "service-not-allowed") {
          setMicError(
            "Mic permission nahi mili. Browser settings mein mic allow karein ya neeche likhkar command bhejein."
          );
        } else {
          setMicError(
            "Awaaz saaf sunai nahi di. Dobara mic dabayein ya neeche type karein."
          );
        }
      };

      rec.onend = () => {
        setListening(false);
      };

      recognitionRef.current = rec;
      setListening(true);
      rec.start();
    } catch {
      setListening(false);
      setMicError("Mic shuru nahi ho paya. Neeche likhkar command bhejein.");
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Bolkar Apni Dukaan Chalayein"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4"
    >
      <div className="w-full max-w-md rounded-3xl bg-white p-6 shadow-2xl border border-[#E2D9CE] max-h-[90vh] overflow-y-auto">
        <div className="flex items-start justify-between">
          <div>
            <h2 className="text-lg font-bold text-[#322D29]">
              🎙️ Bolkar Apni Dukaan Chalayein
            </h2>
            <p className="text-xs text-[#6C6259] mt-0.5">
              Mic dabao aur bolo — hum samajh jayenge
            </p>
          </div>
          <button
            type="button"
            aria-label="Close"
            onClick={() => {
              recognitionRef.current?.stop();
              setListening(false);
              setShowVoiceModal(false);
            }}
            className="rounded-full p-1.5 hover:bg-[#EFE9E1]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Big Mic Trigger */}
        <div className="mt-5 flex flex-col items-center">
          <button
            type="button"
            onClick={toggleListening}
            aria-label={listening ? "Listening" : "Mic dabao aur bolo"}
            className={`flex h-20 w-20 items-center justify-center rounded-full text-white shadow-lg transition-transform active:scale-95 ${
              listening
                ? "bg-[#B84534] ring-8 ring-[#B84534]/20"
                : "bg-[#72383D] hover:bg-[#844147]"
            }`}
          >
            {listening ? (
              <MicOff className="h-8 w-8" />
            ) : (
              <Mic className="h-8 w-8" />
            )}
          </button>
          <p className="mt-2.5 text-xs font-semibold text-[#322D29]">
            {listening ? "Sun raha hoon... Boliye" : "Mic dabao aur bolo"}
          </p>
        </div>

        {micError && (
          <div className="mt-4 rounded-2xl border border-[#E6CFA5] bg-[#F5ECDB] px-3.5 py-2.5 text-xs text-[#6C5226]">
            {micError}
          </div>
        )}

        {transcript && (
          <div className="mt-4 rounded-2xl bg-[#EFE9E1] px-4 py-3 text-xs space-y-1">
            <p className="text-[#6C6259]">
              Aapne kaha: <strong className="text-[#322D29]">“{transcript}”</strong>
            </p>
            {reply && (
              <p className="font-bold text-[#72383D] text-sm">{reply}</p>
            )}
          </div>
        )}

        {/* Text Fallback Input */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!textInput.trim()) return;
            executeCommand(textInput);
            setTextInput("");
          }}
          className="mt-4 flex items-center gap-2"
        >
          <input
            type="text"
            value={textInput}
            onChange={(e) => setTextInput(e.target.value)}
            placeholder="Ya yahan likhkar command bhejein..."
            aria-label="Voice command text fallback"
            className="flex-1 rounded-xl border border-[#D8CFC3] px-3.5 py-2.5 text-xs text-[#322D29] focus:border-[#72383D] focus:outline-none"
          />
          <button
            type="submit"
            aria-label="Run command"
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#72383D] text-white hover:bg-[#844147]"
          >
            <Send className="h-4 w-4" />
          </button>
        </form>

        {/* Example Commands */}
        <div className="mt-5">
          <p className="text-[11px] font-bold text-[#6C6259] tracking-wide mb-2">
            AISE BOLO:
          </p>
          <div className="space-y-1.5">
            {EXAMPLE_COMMANDS.map((cmd) => (
              <button
                key={cmd}
                type="button"
                onClick={() => executeCommand(cmd)}
                className="flex w-full items-center justify-between rounded-xl border border-[#EFE9E1] bg-[#FAF7F2] px-3.5 py-2 text-left text-xs font-medium text-[#322D29] hover:border-[#72383D] hover:bg-[#EFE9E1] transition-colors"
              >
                <span>“{cmd}”</span>
                <span className="text-[10px] font-semibold text-[#72383D]">
                  Try
                </span>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
