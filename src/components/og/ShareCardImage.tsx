/* eslint-disable @next/next/no-img-element -- Satori renders plain <img>, not next/image. */
import type { ReactNode } from "react";
import {
  fitFontSize,
  INK,
  PAPER,
  SHARE_SIZES,
  type ShareCard,
  type ShareFormat,
  type ShareStat,
} from "@/lib/share";

/**
 * The share image, rendered by Satori (next/og). Satori rules worth remembering:
 * flexbox only (no grid, no calc), every element with more than one child needs
 * display: flex, children must be strings (not numbers), no fragments, and no
 * undefined style values.
 */

const DISPLAY = "Bricolage Grotesque";
const MONO = "Geist Mono";
const SANS = "Geist";
const ACID = "#c6ff3d";

const SIZES = {
  landscape: {
    pad: 56,
    gap: 20,
    avatar: 104,
    login: 64,
    kicker: 20,
    personaWidth: 420,
    personaEmoji: 72,
    personaName: 44,
    personaPad: 28,
    tagline: 20,
    tileLabel: 16,
    tileValue: 48,
    tilePadX: 26,
    tilePadY: 20,
    footer: 20,
  },
  story: {
    pad: 80,
    gap: 28,
    avatar: 152,
    login: 76,
    kicker: 28,
    personaWidth: 0,
    personaEmoji: 128,
    personaName: 80,
    personaPad: 48,
    tagline: 34,
    tileLabel: 24,
    tileValue: 72,
    tilePadX: 40,
    tilePadY: 34,
    footer: 30,
  },
} as const;

type Sizes = (typeof SIZES)[ShareFormat];

function glow(color: string): string {
  return [
    `radial-gradient(ellipse 70% 55% at 0% 0%, ${color}55, transparent 60%)`,
    `radial-gradient(ellipse 60% 45% at 100% 100%, #ff4fb040, transparent 60%)`,
  ].join(", ");
}

function Stars({ count, color, size }: { count: number; color: string; size: number }) {
  return (
    <div style={{ display: "flex", gap: Math.round(size * 0.2) }}>
      {Array.from({ length: 5 }, (_, i) => (
        <svg key={i} width={size} height={size} viewBox="0 0 24 24">
          <path
            d="M12 2l2.9 6.6 7.1.7-5.4 4.8 1.6 7-6.2-3.7-6.2 3.7 1.6-7L2 9.3l7.1-.7z"
            fill={color}
            fillOpacity={i < count ? 1 : 0.25}
          />
        </svg>
      ))}
    </div>
  );
}

const ellipsis = { overflow: "hidden", whiteSpace: "nowrap", textOverflow: "ellipsis" } as const;

function Header({ card, s, width }: { card: ShareCard; s: Sizes; width: number }) {
  const login = `@${card.login}`;
  const textWidth = width - s.avatar - s.gap;
  return (
    <div style={{ display: "flex", alignItems: "center", gap: s.gap }}>
      <img
        src={card.avatarUrl}
        width={s.avatar}
        height={s.avatar}
        alt=""
        style={{
          borderRadius: Math.round(s.avatar * 0.26),
          border: `4px solid ${card.persona.color}`,
        }}
      />
      <div style={{ display: "flex", flexDirection: "column", width: textWidth }}>
        <div
          style={{
            fontFamily: DISPLAY,
            fontSize: fitFontSize(login, textWidth, s.login, s.login * 0.5),
            lineHeight: 1.05,
            color: PAPER,
            ...ellipsis,
          }}
        >
          {login}
        </div>
        <div
          style={{
            fontFamily: MONO,
            fontSize: s.kicker,
            color: `${PAPER}b3`,
            letterSpacing: 2,
            textTransform: "uppercase",
            marginTop: 8,
          }}
        >
          {`my ${card.year} · GitHub Wrapped`}
        </div>
      </div>
    </div>
  );
}

function PersonaCard({ card, s, story }: { card: ShareCard; s: Sizes; story: boolean }) {
  const persona = card.persona;
  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        gap: s.gap,
        background: persona.color,
        color: INK,
        borderRadius: Math.round(s.personaPad * 1.1),
        padding: s.personaPad,
        ...(story ? { transform: "rotate(-2deg)" } : { width: s.personaWidth }),
      }}
    >
      <div style={{ display: "flex", fontSize: s.personaEmoji, lineHeight: 1 }}>
        {persona.emoji}
      </div>
      <div style={{ display: "flex", flexDirection: "column", flex: 1, gap: 8 }}>
        <Stars count={persona.stars} color={INK} size={s.tileLabel + 2} />
        <div
          style={{
            fontFamily: MONO,
            fontSize: s.tileLabel,
            letterSpacing: 2,
            textTransform: "uppercase",
          }}
        >
          {`${persona.rarity} persona`}
        </div>
        <div style={{ fontFamily: DISPLAY, fontSize: s.personaName, lineHeight: 1.02 }}>
          {persona.name}
        </div>
        {story ? (
          <div style={{ fontFamily: SANS, fontSize: s.tagline, lineHeight: 1.3, marginTop: 4 }}>
            {persona.tagline}
          </div>
        ) : null}
      </div>
    </div>
  );
}

function Tile({ stat, s, width }: { stat: ShareStat; s: Sizes; width: number }) {
  const inner = width - s.tilePadX * 2;
  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        width,
        padding: `${s.tilePadY}px ${s.tilePadX}px`,
        borderRadius: s.tilePadX,
        background: "rgba(255,255,255,0.06)",
        border: "2px solid rgba(255,255,255,0.12)",
      }}
    >
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 10,
          fontFamily: MONO,
          fontSize: s.tileLabel,
          letterSpacing: 2,
          textTransform: "uppercase",
          color: `${PAPER}b3`,
        }}
      >
        {stat.dot ? (
          <div
            style={{
              width: Math.round(s.tileLabel * 0.65),
              height: Math.round(s.tileLabel * 0.65),
              borderRadius: 999,
              background: stat.dot,
            }}
          />
        ) : null}
        {stat.label}
      </div>
      <div
        style={{
          fontFamily: DISPLAY,
          fontSize: fitFontSize(stat.value, inner, s.tileValue, s.tileValue * 0.55),
          lineHeight: 1.2,
          color: stat.color,
          marginTop: 4,
          ...ellipsis,
        }}
      >
        {stat.value}
      </div>
    </div>
  );
}

/** 2x2 tiles as two flex rows (Satori has no grid). */
function Tiles({ card, s, width }: { card: ShareCard; s: Sizes; width: number }) {
  const tileWidth = Math.floor((width - s.gap) / 2);
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: s.gap, width }}>
      {[card.stats.slice(0, 2), card.stats.slice(2, 4)].map((row, i) => (
        <div key={i} style={{ display: "flex", gap: s.gap }}>
          {row.map((stat) => (
            <Tile key={stat.label} stat={stat} s={s} width={tileWidth} />
          ))}
        </div>
      ))}
    </div>
  );
}

function Footer({ site, color, s }: { site: string; color: string; s: Sizes }) {
  return (
    <div
      style={{
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        fontFamily: MONO,
        fontSize: s.footer,
        color: `${PAPER}99`,
      }}
    >
      <div>{site}</div>
      <div style={{ color }}>get yours →</div>
    </div>
  );
}

function Frame({
  color,
  pad,
  gap,
  children,
}: {
  color: string;
  pad: number;
  gap: number;
  children: ReactNode;
}) {
  return (
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        gap,
        padding: pad,
        backgroundColor: INK,
        backgroundImage: glow(color),
        color: PAPER,
        fontFamily: SANS,
      }}
    >
      {children}
    </div>
  );
}

export function ShareCardImage({
  card,
  format,
  site,
}: {
  card: ShareCard;
  format: ShareFormat;
  site: string;
}) {
  const s = SIZES[format];
  const color = card.persona.color;
  const content = SHARE_SIZES[format].width - s.pad * 2;

  if (format === "story") {
    return (
      <Frame color={color} pad={s.pad} gap={s.gap}>
        <Header card={card} s={s} width={content} />
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            fontFamily: DISPLAY,
            lineHeight: 0.9,
            letterSpacing: -6,
          }}
        >
          <div style={{ fontSize: 260, color }}>{String(card.year)}</div>
          <div style={{ fontSize: 120 }}>in code.</div>
        </div>
        <PersonaCard card={card} s={s} story />
        <Tiles card={card} s={s} width={content} />
        <Footer site={site} color={color} s={s} />
      </Frame>
    );
  }

  return (
    <Frame color={color} pad={s.pad} gap={s.gap}>
      <Header card={card} s={s} width={content} />
      <div style={{ display: "flex", gap: s.gap * 2, alignItems: "center" }}>
        <PersonaCard card={card} s={s} story={false} />
        <Tiles card={card} s={s} width={content - s.personaWidth - s.gap * 2} />
      </div>
      <Footer site={site} color={color} s={s} />
    </Frame>
  );
}

/** Shown when the user can't be loaded: still a good-looking link preview. */
export function FallbackCardImage({ format, site }: { format: ShareFormat; site: string }) {
  const s = SIZES[format];
  const story = format === "story";
  return (
    <Frame color={ACID} pad={s.pad * 1.5} gap={s.gap * 1.5}>
      <div
        style={{
          fontFamily: MONO,
          fontSize: s.kicker,
          letterSpacing: 3,
          textTransform: "uppercase",
          color: ACID,
        }}
      >
        GitHub Wrapped
      </div>
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          gap: s.gap,
          flex: 1,
          justifyContent: "center",
        }}
      >
        <div
          style={{
            fontFamily: DISPLAY,
            fontSize: story ? 150 : 104,
            lineHeight: 0.95,
            letterSpacing: -3,
          }}
        >
          Your year in code.
        </div>
        <div style={{ fontFamily: SANS, fontSize: s.kicker * 1.4, color: `${PAPER}b3` }}>
          Type a username. Get roasted (gently). Share it.
        </div>
      </div>
      <Footer site={site} color={ACID} s={s} />
    </Frame>
  );
}
