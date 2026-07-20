"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { weddingData } from "@/data/wedding";
import { EnvelopeScene } from "@/components/envelope-scene";

type CountdownParts = {
  days: string;
  hours: string;
  minutes: string;
  seconds: string;
};

const targetDate = new Date(weddingData.countdownTarget);

function formatCountdown(target: Date): CountdownParts {
  const diff = Math.max(target.getTime() - Date.now(), 0);
  const totalSeconds = Math.floor(diff / 1000);
  const days = Math.floor(totalSeconds / 86400);
  const hours = Math.floor((totalSeconds % 86400) / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  return {
    days: String(days).padStart(2, "0"),
    hours: String(hours).padStart(2, "0"),
    minutes: String(minutes).padStart(2, "0"),
    seconds: String(seconds).padStart(2, "0"),
  };
}

function RevealSection({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return (
    <section className={`reveal-card ${className}`} data-reveal>
      {children}
    </section>
  );
}

export function InvitationSite() {
  const [opened, setOpened] = useState(false);
  const openedRef = useRef(false);
  const [countdown, setCountdown] = useState<CountdownParts>(() =>
    formatCountdown(targetDate),
  );

  useEffect(() => {
    const timer = window.setInterval(() => {
      setCountdown(formatCountdown(targetDate));
    }, 1000);

    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    if (!opened) {
      return;
    }

    const sections = Array.from(
      document.querySelectorAll<HTMLElement>("[data-reveal]"),
    );

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      {
        threshold: 0.2,
        rootMargin: "0px 0px -10% 0px",
      },
    );

    sections.forEach((section) => observer.observe(section));

    return () => observer.disconnect();
  }, [opened]);

  const handleOpen = useCallback(() => {
    if (openedRef.current) return;

    openedRef.current = true;
    setOpened(true);

    window.setTimeout(() => {
      document.getElementById("countdown")?.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
    }, 650);
  }, []);

  return (
    <main className="site-shell">
      {!opened ? (
        <section className="intro-overlay" aria-label="Düğün davetiyesi giriş ekranı">
          <button
            type="button"
            aria-label="Zarfı açmak için dokunun"
            className="intro-overlay-button"
            onClick={handleOpen}
          >
            <EnvelopeScene opened={opened} onOpen={handleOpen} />
          </button>
        </section>
      ) : null}

      {opened ? (
        <>
      <section className="hero hero-open">
        <div className="hero-orb hero-orb-left" />
        <div className="hero-orb hero-orb-right" />
        <div className="hero-grid" />
        <div className="hero-paper" aria-hidden="true" />

        <div className="hero-inner">
          <div className="hero-copy is-visible">
            <p className="eyebrow">Evleniyoruz</p>
            <h1>{weddingData.coupleNames}</h1>
            <p className="hero-lead">{weddingData.headline}</p>
            <p className="hero-subcopy">
              Kaydırdıkça açılan hikaye akışı, geri sayım, gerçek mektup fotoğrafı,
              harita, saat saat program ve sorular tek yerde.
            </p>
            <a className="scroll-link" href="#countdown">
              Aşağı kaydır
            </a>
          </div>
        </div>
      </section>

      <RevealSection className="section-card countdown-card" >
        <div className="section-intro">
          <span className="section-kicker">Geri sayım</span>
          <h2>O güne az kaldı</h2>
          <p>{weddingData.coverDate} · {weddingData.dateLabel}</p>
        </div>
        <div id="countdown" className="countdown-grid" aria-live="polite">
          <div className="countdown-item">
            <strong>{countdown.days}</strong>
            <span>Gün</span>
          </div>
          <div className="countdown-item">
            <strong>{countdown.hours}</strong>
            <span>Saat</span>
          </div>
          <div className="countdown-item">
            <strong>{countdown.minutes}</strong>
            <span>Dakika</span>
          </div>
          <div className="countdown-item">
            <strong>{countdown.seconds}</strong>
            <span>Saniye</span>
          </div>
        </div>
      </RevealSection>

      <RevealSection className="split-section">
        <div className="letter-card">
          <div className="letter-photo">
            <div className="letter-photo-inner">
              <span className="section-kicker">Gerçek hayat mektubu</span>
              <h2>{weddingData.letterPhotoTitle}</h2>
              <p>{weddingData.letterPhotoText}</p>
            </div>
          </div>
        </div>

        <div className="event-card">
          <span className="section-kicker">Kimler, nerede, ne zaman</span>
          <h2>{weddingData.venueName}</h2>
          <p className="event-copy">{weddingData.venueDetail}</p>
          <dl className="details-list">
            <div>
              <dt>Kimler</dt>
              <dd>{weddingData.coupleNames}</dd>
            </div>
            <div>
              <dt>Yer</dt>
              <dd>{weddingData.venueCity}</dd>
            </div>
            <div>
              <dt>Saat</dt>
              <dd>{weddingData.venueHours}</dd>
            </div>
            <div>
              <dt>Tarih</dt>
              <dd>{weddingData.coverDate}</dd>
            </div>
          </dl>
        </div>
      </RevealSection>

      <RevealSection className="map-section">
        <div className="section-intro compact">
          <span className="section-kicker">Konum</span>
          <h2>Google Maps ile tam adres</h2>
          <p>Harita, tarife hızlı erişim ve davet kartı birlikte geliyor.</p>
        </div>
        <div className="map-grid">
          <div className="map-frame">
            <iframe
              title="Düğün konumu"
              src={weddingData.mapEmbedUrl}
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
            />
          </div>
          <div className="map-card">
            <p className="map-title">{weddingData.venueName}</p>
            <p>{weddingData.venueCity}</p>
            <p>{weddingData.coverDate} · {weddingData.venueHours}</p>
            <a href={weddingData.mapsLink} target="_blank" rel="noreferrer">
              Yol tarifi al
            </a>
          </div>
        </div>
      </RevealSection>

      <RevealSection className="timeline-section">
        <div className="section-intro compact">
          <span className="section-kicker">Düğün akışı</span>
          <h2>Günün ritmi</h2>
          <p>Saat saat ilerleyen, okunması kolay bir çizelge.</p>
        </div>
        <ol className="timeline-list">
          {weddingData.schedule.map((item) => (
            <li key={`${item.time}-${item.title}`} className="timeline-item">
              <div className="timeline-time">{item.time}</div>
              <div className="timeline-copy">
                <h3>{item.title}</h3>
                <p>{item.description}</p>
              </div>
            </li>
          ))}
        </ol>
      </RevealSection>

      <RevealSection className="faq-section">
        <div className="section-intro compact">
          <span className="section-kicker">Soru cevap</span>
          <h2>Merak ettikleriniz</h2>
          <p>İstediğin gibi artırıp azaltabileceğin bir akordeon yapı.</p>
        </div>
        <div className="faq-list">
          {weddingData.faqs.map((item) => (
            <details key={item.question} className="faq-item">
              <summary>{item.question}</summary>
              <p>{item.answer}</p>
            </details>
          ))}
        </div>
      </RevealSection>

      <footer className="site-footer">
        <p>{weddingData.coupleNames}</p>
        <span>{weddingData.coverDate}</span>
        <strong>Sevgiyle bekliyoruz.</strong>
      </footer>
        </>
      ) : null}
    </main>
  );
}
