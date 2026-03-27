'use client';
import { useCallback, useEffect, useRef, useState } from 'react';

interface SpeechSettings {
  rate:   number;
  voiceURI: string;
  autoPlay: boolean;
}

function loadSettings(): SpeechSettings {
  if (typeof window === 'undefined')
    return { rate: 1, voiceURI: '', autoPlay: true };
  try {
    return JSON.parse(localStorage.getItem('signspeak_tts') || '{}');
  } catch {
    return { rate: 1, voiceURI: '', autoPlay: true };
  }
}

export function useSpeech() {
  const [speaking,   setSpeaking]  = useState(false);
  const [voices,     setVoices]    = useState<SpeechSynthesisVoice[]>([]);
  const [settings,   setSettings]  = useState<SpeechSettings>(loadSettings);
  const lastTextRef = useRef<string>('');

  // Load voices
  useEffect(() => {
    const load = () => setVoices(window.speechSynthesis.getVoices());
    load();
    window.speechSynthesis.addEventListener('voiceschanged', load);
    return () => window.speechSynthesis.removeEventListener('voiceschanged', load);
  }, []);

  const speak = useCallback((text: string) => {
    if (!text || typeof window === 'undefined') return;
    window.speechSynthesis.cancel();
    const utt = new SpeechSynthesisUtterance(text);
    utt.rate = settings.rate ?? 1;
    if (settings.voiceURI) {
      const voice = voices.find(v => v.voiceURI === settings.voiceURI);
      if (voice) utt.voice = voice;
    }
    utt.onstart = () => setSpeaking(true);
    utt.onend   = () => setSpeaking(false);
    utt.onerror = () => setSpeaking(false);
    lastTextRef.current = text;
    window.speechSynthesis.speak(utt);
  }, [settings, voices]);

  const replay = useCallback(() => {
    if (lastTextRef.current) speak(lastTextRef.current);
  }, [speak]);

  const saveSettings = useCallback((updates: Partial<SpeechSettings>) => {
    const next = { ...settings, ...updates };
    setSettings(next);
    localStorage.setItem('signspeak_tts', JSON.stringify(next));
  }, [settings]);

  return { speak, replay, speaking, voices, settings, saveSettings };
}
