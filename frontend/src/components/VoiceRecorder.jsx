/**
 * VoiceRecorder Component
 * ========================
 * Records audio from the user's microphone using the Web Audio API.
 * Sends the recording to Whisper (backend) for transcription.
 * The transcribed text is then sent as a regular chat message.
 */

import { useState, useRef, useCallback } from 'react';
import { Mic, MicOff, Loader2 } from 'lucide-react';
import toast from 'react-hot-toast';
import { transcribeAudio } from '../api/client';
import { useChat } from '../context/ChatContext';

export default function VoiceRecorder() {
  const { sendMessage, language } = useChat();
  const [isRecording,  setIsRecording]  = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const mediaRecorderRef = useRef(null);
  const chunksRef        = useRef([]);

  const startRecording = useCallback(async () => {
    // Request microphone permission
    let stream;
    try {
      stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    } catch {
      toast.error('Microphone access denied. Please allow microphone permissions.');
      return;
    }

    chunksRef.current = [];
    const recorder = new MediaRecorder(stream, { mimeType: 'audio/webm' });
    mediaRecorderRef.current = recorder;

    // Collect audio chunks as they arrive
    recorder.ondataavailable = (e) => {
      if (e.data.size > 0) chunksRef.current.push(e.data);
    };

    // When recording stops, send to backend
    recorder.onstop = async () => {
      stream.getTracks().forEach(t => t.stop()); // Release microphone
      const blob = new Blob(chunksRef.current, { type: 'audio/webm' });

      setIsProcessing(true);
      try {
        const result = await transcribeAudio(blob, language);
        const text = result.transcribed_text?.trim();
        if (text) {
          toast.success(`Heard: "${text}"`);
          sendMessage(text);  // Send transcribed text as chat message
        } else {
          toast.error('Could not understand audio. Please try again.');
        }
      } catch (err) {
        toast.error(`Voice error: ${err.message}`);
      } finally {
        setIsProcessing(false);
      }
    };

    recorder.start();
    setIsRecording(true);
    toast('🎙️ Recording... tap again to stop', { icon: '🔴', duration: 2000 });
  }, [language, sendMessage]);

  const stopRecording = useCallback(() => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
    }
  }, [isRecording]);

  const toggle = () => isRecording ? stopRecording() : startRecording();

  return (
    <button
      id="voice-btn"
      onClick={toggle}
      disabled={isProcessing}
      title={isRecording ? 'Stop recording' : 'Start voice input'}
      className={`w-10 h-10 rounded-xl flex items-center justify-center transition-all duration-200 flex-shrink-0
        ${isProcessing
          ? 'bg-white/10 text-slate-400 cursor-wait'
          : isRecording
            ? 'bg-red-500 text-white recording-pulse shadow-lg shadow-red-500/40'
            : 'bg-white/5 border border-white/10 text-slate-400 hover:text-white hover:bg-white/10'
        }`}
    >
      {isProcessing
        ? <Loader2 size={17} className="animate-spin" />
        : isRecording
          ? <MicOff size={17} />
          : <Mic size={17} />
      }
    </button>
  );
}
