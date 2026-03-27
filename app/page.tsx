"use client";

import Link from "next/link";
import Marquee from "react-fast-marquee";
import { HandMetal, MonitorSpeaker, Zap, Wifi, Database, Shield } from "lucide-react";
import { useEffect, useState } from "react";

export default function Home() {
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReducedMotion(media.matches);
    update();
    media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, []);

  return (
    <main className="page-user relative flex min-h-screen flex-col overflow-hidden">
      <section className="relative px-4 py-20 md:px-8 md:py-32">
        <span aria-hidden="true" className="decorative-number left-2 top-4">01</span>
        <span aria-hidden="true" className="decorative-number right-2 top-24">ASL</span>

        <div className="relative mx-auto flex max-w-[95vw] flex-col gap-8">
          <p className="text-sm font-bold uppercase tracking-widest text-[var(--muted-foreground)] md:text-base">
            Offline Sign To Speech System
          </p>

          <h1 className="text-[clamp(3rem,12vw,14rem)] font-bold uppercase leading-[0.8] tracking-tighter">
            SignSpeak
          </h1>

          <p className="max-w-2xl text-xl font-medium leading-tight tracking-tight text-[var(--muted-foreground)] md:text-2xl">
            Real-time sign language to speech for customer support desks, built for local deployment with strong contrast and kinetic UI feedback.
          </p>

          <div className="flex flex-wrap gap-4">
            <Link href="/user" className="btn-primary">
              <HandMetal size={18} /> START SIGNING
            </Link>
            <Link href="/admin/login" className="btn-ghost">
              <MonitorSpeaker size={18} /> ADMIN LOGIN
            </Link>
          </div>
        </div>
      </section>

      {reducedMotion ? (
        <div className="kinetic-marquee-fast flex min-h-16 items-center px-4 text-xl md:text-2xl">
          LIVE · LOCAL · NO CLOUD · SOCKET FEED · TTS READY ·
        </div>
      ) : (
        <Marquee className="kinetic-marquee-fast py-4" speed={80} gradient={false} autoFill>
          <span className="mx-8 text-xl md:text-2xl">LIVE</span>
          <span className="mx-8 text-xl md:text-2xl">LOCAL</span>
          <span className="mx-8 text-xl md:text-2xl">NO CLOUD</span>
          <span className="mx-8 text-xl md:text-2xl">SOCKET FEED</span>
          <span className="mx-8 text-xl md:text-2xl">TTS READY</span>
        </Marquee>
      )}

      <section className="relative mx-auto grid max-w-[95vw] gap-px bg-[var(--border)] py-20 md:grid-cols-2 md:py-32 lg:grid-cols-3">
        {[
          {
            icon: <HandMetal size={30} />,
            title: "SIGN",
            desc: "Customer signs A-Z letters in front of the kiosk webcam.",
          },
          {
            icon: <Zap size={30} />,
            title: "DETECT",
            desc: "MediaPipe and fingerpose estimate hand landmarks in-browser.",
          },
          {
            icon: <Wifi size={30} />,
            title: "SEND",
            desc: "Socket events push translated messages to admin instantly.",
          },
          {
            icon: <MonitorSpeaker size={30} />,
            title: "SPEAK",
            desc: "Web Speech API replays customer text for store staff.",
          },
          {
            icon: <Database size={30} />,
            title: "STORE",
            desc: "SQLite keeps sessions and messages on-device only.",
          },
          {
            icon: <Shield size={30} />,
            title: "SECURE",
            desc: "Simple admin gate protects the live operations panel.",
          },
        ].map((item) => (
          <article key={item.title} className="card group bg-[var(--background)] p-8 md:p-12">
            <div className="mb-6 text-[var(--accent)]">{item.icon}</div>
            <h2 className="mb-4 text-5xl font-bold uppercase leading-none tracking-tighter md:text-7xl lg:text-6xl">
              {item.title}
            </h2>
            <p className="text-lg font-medium leading-tight tracking-tight text-[var(--muted-foreground)] md:text-xl lg:text-2xl">
              {item.desc}
            </p>
          </article>
        ))}
      </section>

      {reducedMotion ? (
        <div className="kinetic-marquee-slow flex min-h-16 items-center px-4 text-lg md:text-xl">
          NEXT.JS · SOCKET.IO · SQLITE · MEDIAPIPE · FINGERPOSE · WEB SPEECH API ·
        </div>
      ) : (
        <Marquee className="kinetic-marquee-slow py-4" speed={40} gradient={false} autoFill>
          <span className="mx-8 text-lg md:text-xl">NEXT.JS</span>
          <span className="mx-8 text-lg md:text-xl">SOCKET.IO</span>
          <span className="mx-8 text-lg md:text-xl">SQLITE</span>
          <span className="mx-8 text-lg md:text-xl">MEDIAPIPE</span>
          <span className="mx-8 text-lg md:text-xl">FINGERPOSE</span>
          <span className="mx-8 text-lg md:text-xl">WEB SPEECH API</span>
        </Marquee>
      )}

      <footer className="border-t-2 border-[var(--border)] px-4 py-8 text-sm font-bold uppercase tracking-wider text-[var(--muted-foreground)] md:px-8 md:text-base">
        SignSpeak v2.0 · College Prototype · Akhila · Aswathi · Darshini · Nandana · Arathy
      </footer>
    </main>
  );
}

