import { memo, useEffect, useLayoutEffect, useRef, useState } from "react";
import type { CSSProperties } from "react";
import { useLanguage } from "./i18n";
import "./christmas-countdown.css";

// Europe/Lisbon is UTC+0 on this date; all visitors share the same deadline.
export const CHRISTMAS_DEADLINE = Date.parse("2026-12-30T23:59:00+00:00");
export function countdownParts(now: number) {
  const seconds = Math.max(0, Math.ceil((CHRISTMAS_DEADLINE - now) / 1000));
  return [Math.floor(seconds / 86400), Math.floor(seconds / 3600) % 24, Math.floor(seconds / 60) % 60, seconds % 60];
}
const asset = (name: string) => `${import.meta.env.BASE_URL}${encodeURIComponent(name)}`;

export function ChristmasSnow() {
  return <div className="site-christmas-snow" aria-hidden="true">{Array.from({ length: 48 }, (_, i) => <i key={i} style={{ "--x": `${(i * 37 + 9) % 100}%`, "--size": `${3 + i % 7}px`, "--duration": `${11 + i % 13}s`, "--delay": `${-i * 2.3}s`, "--drift": `${(i % 2 ? 1 : -1) * (20 + i % 45)}px`, "--opacity": .3 + (i % 6) * .1 } as CSSProperties} />)}</div>;
}

export function ChristmasOrnaments() {
  // Show both sides on the wheel and throughout the site.
  // The CHYNAO CASE screen alone hides the decoration via its scoped CSS.
  return <div className="site-christmas-ornaments" aria-hidden="true">
    <img className="site-ornament site-ornament-left" src={asset("bolas de neve.png")} alt="" />
    <img className="site-ornament site-ornament-right" src={asset("bolas de neve.png")} alt="" />
  </div>;
}

const CalendarLeaf = memo(function CalendarLeaf({ value, label }: { value: number; label: string }) {
  const previous = useRef(value);
  const flipId = useRef(0);
  const [transition, setTransition] = useState<{ from: number; to: number; id: number } | null>(null);
  // Commit the flip before the browser paints the new number: useEffect
  // previously showed one frame of the new value before adding the old leaf.
  useLayoutEffect(() => {
    if (previous.current === value) return;
    const id = ++flipId.current;
    setTransition({ from: previous.current, to: value, id });
    previous.current = value;
    const timer = window.setTimeout(() => {
      setTransition(current => current?.id === id ? null : current);
    }, 700);
    return () => window.clearTimeout(timer);
  }, [value]);
  const format = (number: number) => String(number).padStart(2, "0");
  return <div className="xmas-unit">
    <div className="xmas-calendar" aria-hidden="true">
      <span className="xmas-rings" />
      <span className="xmas-number">{format(value)}</span>
      {transition && (
        <span key={transition.id} className="xmas-page-flip">
          <span className="xmas-page-flip-front">{format(transition.from)}</span>
          <span className="xmas-page-flip-back">{format(transition.to)}</span>
        </span>
      )}
    </div>
    <span className="xmas-unit-label">{label}</span>
  </div>;
});

/** Reusable flip-calendar clock, shared by the Christmas hero and loadout card. */
export function ChristmasFlipCountdown({now, className = ""}: {now:number; className?:string}) {
  const { pick } = useLanguage();
  const parts = countdownParts(now);
  const labels = pick(["DIAS", "HORAS", "MINUTOS", "SEGUNDOS"], ["DAYS", "HOURS", "MINUTES", "SECONDS"]);
  return (
    <div className={`xmas-countdown${className ? ` ${className}` : ""}`} role="timer"
      aria-label={parts.map((value, i) => `${value} ${labels[i]}`).join(", ")}>
      {parts.map((value, i) => <CalendarLeaf key={labels[i]} value={value} label={labels[i]} />)}
    </div>
  );
}

function ChristmasGiveawayCard() {
  const { pick } = useLanguage();
  const [now, setNow] = useState(Date.now);
  useEffect(() => {
    const update = () => setNow(Date.now());
    const timer = window.setInterval(update, 1000);
    document.addEventListener("visibilitychange", update);
    return () => { window.clearInterval(timer); document.removeEventListener("visibilitychange", update); };
  }, []);
  const ended = now >= CHRISTMAS_DEADLINE;
  return <section className="xmas-banner" aria-labelledby="xmas-title">
    <div className="xmas-lights" aria-hidden="true">
      <img
        className="xmas-lights-image"
        src={asset("godchyna_luzes_natal_card_1440.png")}
        alt=""
        draggable={false}
        fetchPriority="high"
      />
    </div>
    <div className="xmas-copy">
      <div className="xmas-snowcap" aria-hidden="true" style={{ backgroundImage: `linear-gradient(to bottom,transparent 65%,#edf7ff 90%),url("${asset("Neve.png")}")` }}>
        {Array.from({ length: 12 }, (_, i) => <i key={i} style={{ left: `${3 + i * 8.3}%`, top: `${12 + (i * 7) % 18}px`, animationDelay: `${-i * .43}s` }} />)}
      </div>
      <h2 id="xmas-title">
        <span className="xmas-heading-line">{pick("Este Natal,", "This Christmas,")}</span>
        <span className="xmas-heading-line xmas-heading-gold"><em>{pick("todas estas skins", "all these skins")}</em></span>
        <span className="xmas-heading-line">{pick("podem ser tuas!", "could be yours!")}</span>
      </h2>
      <div className="xmas-heading-divider" aria-hidden="true">
        <svg className="xmas-divider-bow" viewBox="0 0 44 35" fill="none" xmlns="http://www.w3.org/2000/svg">
          <path d="M20 18L10 33L18 29L22 34L24 19Z" fill="#9D2227" stroke="#D8A758" strokeWidth="1"/>
          <path d="M23 18L32 33L25 29L22 34L21 19Z" fill="#B72D30" stroke="#D8A758" strokeWidth="1"/>
          <path d="M20 14C14 8 6 5 4 10C1 16 8 22 20 18Z" fill="#B82B32" stroke="#F1C576" strokeWidth="1.2"/>
          <path d="M24 14C30 8 38 5 40 10C43 16 36 22 24 18Z" fill="#B82B32" stroke="#F1C576" strokeWidth="1.2"/>
          <path d="M7 12C11 13 15 15 19 17M37 12C33 13 29 15 25 17" stroke="#E87566" strokeWidth="1.2" strokeLinecap="round"/>
          <rect x="18" y="13" width="8" height="8" rx="3" fill="#D64139" stroke="#F1C576" strokeWidth="1.3"/>
        </svg>
      </div>
      <p className="xmas-intro">{pick("Celebra o Natal connosco e ganha este loadout incrível.", "Celebrate Christmas with us and win this incredible loadout.")}</p>
      <p className="xmas-countdown-heading">{ended ? pick("CONTAGEM TERMINADA", "COUNTDOWN COMPLETE") : pick("Não percas esta oportunidade! Faltam:", "Don't miss this opportunity! Time left:")}</p>
      <ChristmasFlipCountdown now={now} />
      <div className="xmas-actions">
        <div className="xmas-proof" role="note">
          <span className="xmas-proof-icon" aria-hidden="true">!</span>
          <p>
            {pick("Para participares, envia a prova de depósito pelo Discord. ", "To enter, send proof of your deposit via Discord. ")}
            <strong>{pick("Sem essa prova, não estarás elegível para o giveaway!", "Without that proof, you won't be eligible for the giveaway!")}</strong>
          </p>
        </div>
        <span className="xmas-actions-separator" aria-hidden="true" />
        <div className="xmas-entry">
          <div className="xmas-partner">
            <span className="xmas-partner-label">{pick("Parceiro oficial", "Official partner")}</span>
            <img className="xmas-partner-logo" src={asset("topskin-logo.png")} alt="TOPSKIN" />
          </div>
          <a className="xmas-participate" href="https://topskin.net/utm/godchyna" target="_blank" rel="noopener noreferrer sponsored">{pick("Participa já!", "Enter now!")} <img className="xmas-button-gnome" src={asset("gnomo.png")} alt="" aria-hidden="true" /></a>
        </div>
      </div>
    </div>
    <div className="xmas-art">
      <img src={asset("imagem-giveaway-natal-final.webp")} alt={pick("As nove skins de Natal CHYNA sobre prendas com neve e luzes douradas", "The nine CHYNA Christmas skins on snowy gifts with golden lights")} fetchPriority="high" />
    </div>
  </section>;
}


const SHOWMATCH_FACEIT = "https://www.faceit.com/pt/inv/KSXvb6a";
const SHOWMATCH_FORM = "https://docs.google.com/forms/d/e/1FAIpQLSdiE9n1i8eOfGXedinICTE4kRP0fRZ0naC6Vh200bU0SE2wdQ/viewform?pli=1";

function ShanghaiChristmasCard() {
  const { pick } = useLanguage();
  return (
    <section className="shanghai-campaign" aria-label="ShanghaiMasters Christmas Invitational">
      <div className="shanghai-campaign-art" role="img"
        aria-label={pick("ShanghaiMasters Christmas Invitational — 29 dezembro 2026, 20h00. Showmatch 5v5. Cinco Survival Knife ★ Damascus Steel (MW) para a equipa vencedora e Moto Gloves ★ POW! (FT) para o MVP. Parceiro oficial TOPSKIN.", "ShanghaiMasters Christmas Invitational — December 29, 2026, 20:00. 5v5 showmatch. Five Survival Knife ★ Damascus Steel (MW) for the winning team and Moto Gloves ★ POW! (FT) for the MVP. Official partner TOPSKIN.")}><img src={asset("banner_de_natal_shanghaimasters_cs2.png")} alt="" draggable={false} fetchPriority="high"/></div>
      <div className="shanghai-mobile-copy">
        <h2>ShanghaiMasters<br/>Christmas Invitational</h2>
        <p>{pick("5v5 • PRÉMIOS • COMPETIÇÃO • COMUNIDADE", "5v5 • PRIZES • COMPETITION • COMMUNITY")}</p>
        <p className="shanghai-mobile-instructions">{pick("Junta-te ao nosso evento especial de Natal, compete com a comunidade e habilita-te a ganhar prémios incríveis! Para participares no Showmatch, basta aderires à nossa comunidade na FACEIT e preencheres o formulário de participação.", "Join our special Christmas event, compete with the community and get a chance to win amazing prizes! To take part in the Showmatch, simply join our FACEIT community and fill in the registration form.")}</p>
        <time dateTime="2026-12-29T20:00">{pick("29 DEZEMBRO 2026", "29 DECEMBER 2026")} · 20H00</time>
        <div className="shanghai-partner">
          <span>{pick("Parceiro oficial", "Official partner")}</span>
          <img src={asset("topskin-logo.png")} alt="TOPSKIN"/>
        </div>
      </div>
      <div className="shanghai-mobile-art" role="img"
        aria-label={pick("5 Survival Knife ★ Damascus Steel (MW) para a equipa vencedora; Moto Gloves ★ POW! (FT) para o MVP do jogo.", "5 Survival Knife ★ Damascus Steel (MW) for the winning team; Moto Gloves ★ POW! (FT) for the match MVP.")}><img src={asset("banner_de_natal_shanghaimasters_cs2.png")} alt="" draggable={false}/></div>
      <p className="shanghai-desktop-instructions">
        {pick("Junta-te ao nosso evento especial de Natal, compete com a comunidade e habilita-te a ganhar prémios incríveis! Para participares no Showmatch, adere à nossa comunidade FACEIT e preenche o formulário de participação.", "Join our special Christmas event, compete with the community and get a chance to win amazing prizes! To participate in the Showmatch, join our FACEIT community and complete the registration form.")}
      </p>
      <div className="shanghai-signup-actions">
        <a className="xmas-participate shanghai-faceit" href={SHOWMATCH_FACEIT} target="_blank" rel="noopener noreferrer">
          <span className="shanghai-faceit-mark" aria-hidden="true"><img src={asset("faceit.png")} alt="" style={{display:"block",width:"100%",height:"100%",objectFit:"contain"}} draggable={false}/></span>
          {pick("Adere já à nossa comunidade!", "Join our community!")}
        </a>
        <a className="xmas-participate shanghai-form" href={SHOWMATCH_FORM} target="_blank" rel="noopener noreferrer">
          <span className="shanghai-form-mark" aria-hidden="true">✎</span>
          {pick("Formulário de participação", "Registration form")}
        </a>
      </div>
    </section>
  );
}

export default function ChristmasCountdown() {
  const { pick } = useLanguage();
  const [active, setActive] = useState(0);
  const touchStart = useRef<{x:number;y:number} | null>(null);
  // Like HomeGiveawayRotator, keep a single repeating timer. Hover, arrow
  // focus and OS motion settings must not disable automatic card selection.
  useEffect(() => {
    const timer = window.setInterval(() => {
      if (!document.hidden) setActive(current => (current + 1) % 2);
    }, 10000);
    return () => window.clearInterval(timer);
  }, []);
  const titles = [pick("Giveaway de Natal", "Christmas giveaway"), "ShanghaiMasters Christmas Invitational"];
  const move = () => setActive(current => (current + 1) % 2);
  return (
    <section id="inicio" className="christmas-campaigns"
      aria-label={pick("Destaques de Natal", "Christmas highlights")}
      aria-roledescription={pick("carrossel", "carousel")}
      onTouchStart={event => {
        const t = event.touches[0];
        if (t) touchStart.current = { x:t.clientX, y:t.clientY };
      }}
      onTouchEnd={event => {
        const t = event.changedTouches[0], start = touchStart.current;
        touchStart.current = null;
        if (!t || !start) return;
        const dx = t.clientX - start.x, dy = t.clientY - start.y;
        if (Math.abs(dx) > 55 && Math.abs(dx) > Math.abs(dy) * 1.3) move();
      }}
      onTouchCancel={() => { touchStart.current = null; }}
    >
      <div className="christmas-campaign-viewport">
        <div className="christmas-campaign-track" style={{transform:`translate3d(-${active * 100}%, 0, 0)`}}>
          <div className="christmas-campaign-slide" role="group" aria-label={titles[0]} aria-hidden={active !== 0} inert={active !== 0}>
            <ChristmasGiveawayCard/>
          </div>
          <div className="christmas-campaign-slide" role="group" aria-label={titles[1]} aria-hidden={active !== 1} inert={active !== 1}>
            <ShanghaiChristmasCard/>
          </div>
        </div>
        <button className="christmas-campaign-arrow prev" type="button" onClick={move} aria-label={pick("Card anterior", "Previous card")}><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m15 18-6-6 6-6"/></svg></button>
        <button className="christmas-campaign-arrow next" type="button" onClick={move} aria-label={pick("Próximo card", "Next card")}><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m9 18 6-6-6-6"/></svg></button>
      </div>
      <div className="christmas-campaign-controls">
        {titles.map((title,i) => <button key={i} className="christmas-campaign-dot" type="button" aria-label={title} aria-current={active === i ? true : undefined} onClick={() => setActive(i)}/>)}
      </div>
    </section>
  );
}
