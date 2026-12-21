import { useId } from "react";
import { interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { ink } from "../brand";
import { ACTIONS, HandItem, type Action, type Held } from "./Act";

export type Look = {
  outfit: string;
  trim?: string;
  skin?: string;
  hair?: string;
  beard?: "full" | "goatee" | "mustache" | "whiskers" | "none";
  longHair?: boolean;
  hat?: "crown" | "flatcap" | "beret" | "tricorne" | "helmet" | "hood" | "brim" | "chullo" | "futou" | "pickelhaube" | "bicorne" | "tophat" | "shako" | "kepi" | "turban" | "royal-turban" | "wig" | "bald" | "none";
  hatColor?: string;
  collar?: boolean;
  robe?: boolean;
  prop?: Held;
};
export type Mood = "neutral" | "worried" | "angry" | "happy" | "shocked";

const O = { stroke: ink, strokeWidth: 6, strokeLinejoin: "round", strokeLinecap: "round" } as const;

const Hat: React.FC<{ kind: Look["hat"]; color: string }> = ({ kind, color }) => {
  switch (kind) {
    case "crown":
      return (
        <g {...O}>
          <path d="M88 128L78 52L114 88L150 36L186 88L222 52L212 128Q150 112 88 128Z" fill="#E9B82E" />
          <circle cx={150} cy={92} r={9} fill="#D8392B" strokeWidth={4} />
          <circle cx={112} cy={102} r={7} fill="#2F5FAE" strokeWidth={4} />
          <circle cx={188} cy={102} r={7} fill="#4F8A4C" strokeWidth={4} />
        </g>
      );
    case "flatcap":
      return (
        <g {...O}>
          <path d="M84 112Q70 58 150 54Q230 58 216 112Z" fill={color} />
          <path d="M70 128Q150 92 230 128Q150 140 70 128Z" fill={color} />
        </g>
      );
    case "beret":
      return (
        <g {...O}>
          <path d="M84 122Q44 92 96 64Q170 34 232 76Q252 104 212 122Q150 104 84 122Z" fill={color} />
          <path d="M206 78Q246 22 268 46Q262 78 214 92Z" fill="#F4F1EA" />
        </g>
      );
    case "tricorne":
      return (
        <g {...O}>
          <path d="M100 108Q104 48 150 48Q196 48 200 108Z" fill={color} />
          <path d="M46 92Q98 132 150 84Q202 132 254 92Q232 140 150 130Q68 140 46 92Z" fill={color} />
        </g>
      );
    case "helmet":
      return (
        <g {...O}>
          <path d="M92 118Q92 44 150 40Q208 44 208 118Z" fill="#9AA3AD" />
          <path d="M150 40Q166 72 160 116" fill="none" strokeWidth={4} />
          <path d="M56 108Q150 150 244 108Q224 136 150 138Q76 136 56 108Z" fill="#838C97" />
        </g>
      );
    case "hood":
      return <path {...O} d="M76 236Q60 60 150 52Q240 60 224 236Q214 120 150 112Q86 120 76 236Z" fill={color} />;
    case "brim":
      return (
        <g {...O}>
          <path d="M102 112Q98 40 150 40Q202 40 198 112Z" fill={color} />
          <path d="M44 112Q150 78 256 112Q250 140 150 130Q50 140 44 112Z" fill={color} />
          <path d="M101 100Q150 86 199 100" fill="none" stroke="#E9B82E" strokeWidth={9} />
        </g>
      );
    case "chullo":
      return (
        <g {...O}>
          <path d="M82 206Q72 60 150 44Q228 60 218 206L198 176Q204 122 150 120Q96 122 102 176Z" fill={color} />
          <path d="M96 106Q150 78 204 106" fill="none" stroke="#E9B82E" strokeWidth={9} />
          <circle cx={150} cy={42} r={13} fill="#E9B82E" strokeWidth={5} />
        </g>
      );
    case "futou":
      return (
        <g {...O}>
          <path d="M24 108H276" strokeWidth={16} />
          <path d="M90 126V92H210V126Q150 110 90 126Z" fill={color} />
          <path d="M112 92V48H188V92Z" fill={color} />
        </g>
      );
    case "pickelhaube":
      return (
        <g {...O}>
          <path d="M142 46L150 -14L158 46Z" fill="#E9B82E" />
          <path d="M90 120Q88 46 150 42Q212 46 210 120Z" fill={color} />
          <path d="M72 118Q150 92 228 118Q222 140 150 130Q78 140 72 118Z" fill={color} />
          <path d="M150 66L162 84L182 88L166 100L150 116L134 100L118 88L138 84Z" fill="#E9B82E" strokeWidth={4} />
        </g>
      );
    case "bicorne":
      return (
        <g {...O}>
          <path d="M26 112Q60 34 150 30Q240 34 274 112Q210 92 150 124Q90 92 26 112Z" fill={color} />
          <circle cx={196} cy={74} r={15} fill="#D8392B" strokeWidth={4} />
          <circle cx={196} cy={74} r={6} fill="#FFFFFF" stroke="none" />
        </g>
      );
    case "tophat":
      return (
        <g {...O}>
          <path d="M100 108L94 -8Q150 -22 206 -8L200 108Z" fill={color} />
          <path d="M60 112Q150 84 240 112Q230 134 150 126Q70 134 60 112Z" fill={color} />
          <path d="M99 88Q150 76 201 88" fill="none" stroke="#8A8378" strokeWidth={10} />
        </g>
      );
    case "shako":
      return (
        <g {...O}>
          <path d="M92 118L104 8Q150 -2 196 8L208 118Q150 98 92 118Z" fill={color} />
          <path d="M86 122Q150 98 214 122Q196 142 150 136Q104 142 86 122Z" fill="#2B2320" />
          <circle cx={150} cy={58} r={17} fill="#E9B82E" strokeWidth={4} />
        </g>
      );
    case "kepi":
      return (
        <g {...O}>
          <path d="M90 116L98 48Q150 34 202 48L210 116Q150 96 90 116Z" fill={color} />
          <path d="M93 96Q150 78 207 96L210 116Q150 96 90 116Z" fill="#D8392B" />
          <path d="M96 118Q150 98 204 118Q216 142 150 138Q84 142 96 118Z" fill="#2B2320" />
        </g>
      );
    case "turban":
    case "royal-turban":
      return (
        <g {...O}>
          <path d="M82 130Q56 84 98 56Q150 22 202 56Q244 84 218 130Q150 98 82 130Z" fill={color} />
          <path d="M92 64Q160 60 216 112M84 96Q140 78 190 118M124 42Q190 52 226 88" fill="none" strokeWidth={4} />
          {kind === "royal-turban" ? (
            <>
              <path d="M150 62Q128 10 166 -34Q184 12 158 62Z" fill="#F4F1EA" />
              <path d="M84 118Q150 88 216 118" fill="none" stroke="#F4F1EA" strokeWidth={8} strokeDasharray="1 14" />
              <path d="M150 54L170 80L150 106L130 80Z" fill="#2E9A6B" stroke="#E9B82E" strokeWidth={7} />
            </>
          ) : null}
        </g>
      );
    case "wig":
      return (
        <g {...O}>
          <path d="M92 150Q78 78 150 74Q222 78 208 150Q196 116 150 114Q104 116 92 150Z" fill={color} />
          {[0, 1].map((i) => (
            <g key={i}>
              <circle cx={i ? 222 : 78} cy={162} r={17} fill={color} />
              <circle cx={i ? 224 : 76} cy={194} r={17} fill={color} />
            </g>
          ))}
        </g>
      );
    case "bald":
      return (
        <g {...O}>
          <path d="M92 168Q80 140 94 120Q104 128 104 150Z" fill={color} />
          <path d="M208 168Q220 140 206 120Q196 128 196 150Z" fill={color} />
          <path d="M98 222Q124 196 150 212Q176 196 202 222Q180 236 150 226Q120 236 98 222Z" fill={color} />
        </g>
      );
    default:
      return null;
  }
};

/** A standing person, drawn in code. Feet rest on the bottom edge; 300 x 620 units. */
export const Character: React.FC<{
  look: Look;
  height?: number;
  talking?: boolean;
  mood?: Mood;
  flip?: boolean;
  seed?: number;
  action?: Action;
  /** Overrides what the action puts in the right hand. */
  held?: Held;
}> = ({ look, height = 620, talking = false, mood = "neutral", flip = false, seed = 0, action = "stand", held }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const id = useId().replace(/:/g, "");
  const t = frame / fps + seed * 1.7;
  const skin = look.skin ?? "#F0C5A0";
  const hair = look.hair ?? "#4A2F1F";
  const trim = look.trim ?? "#E9B82E";
  const beard = look.beard ?? "none";

  const blink = t % 3.4 < 0.12 ? 0.1 : 1;
  const bob = Math.sin(t * (talking ? 9 : 2.2)) * (talking ? 4 : 2);
  // Irregular open/close reads as speech without needing the audio.
  const open = talking ? Math.max(0.12, Math.abs(Math.sin(t * 13) * Math.sin(t * 5.3 + 1))) : 0;
  const act = ACTIONS[action === "stand" && talking ? "talk" : action];
  const p = act.pose(t);
  const brow = { neutral: 0, worried: -9, angry: 10, happy: -3, shocked: -7 }[mood];
  const browY = mood === "shocked" ? 134 : 150;
  const hem = look.robe ? 560 : 476;

  const arm = (side: 1 | -1, angle: number, children?: React.ReactNode, swing = false) => (
    <g transform={`translate(${150 + side * 50} 292) rotate(${-side * angle})`}>
      <path d={`M0 0Q${side * 26} 60 ${side * 34} 138`} fill="none" stroke={ink} strokeWidth={48} strokeLinecap="round" />
      <g transform={`translate(${side * 35} 150) rotate(${swing ? side * 70 : side * angle})`}>{children}</g>
      <circle cx={side * 35} cy={156} r={17} fill={skin} {...O} />
      <path d={`M0 0Q${side * 26} 60 ${side * 33} 130`} fill="none" stroke={look.outfit} strokeWidth={36} strokeLinecap="round" />
    </g>
  );

  return (
    <svg width={(height * 300) / 620} height={height} viewBox="0 0 300 620" style={{ overflow: "visible", scale: flip ? "-1 1" : undefined }}>
      <defs>
        <clipPath id={`r${id}`}>
          <rect x={150} y={0} width={200} height={620} />
        </clipPath>
      </defs>
      <ellipse cx={150} cy={612} rx={104} ry={12} fill="#000000" opacity={0.18} />
      <g stroke={ink} strokeLinecap="round">
        {p.step === undefined ? (
          <>
            <path d="M122 440V596M178 440V596" strokeWidth={15} />
            <path d="M118 602H98M182 602H202" strokeWidth={20} />
          </>
        ) : (
          [122, 178].map((x, i) => (
            <g key={x} transform={`rotate(${(i ? -1 : 1) * (p.step ?? 0)} ${x} 440)`}>
              <path d={`M${x} 440V594`} strokeWidth={15} />
              <path d={`M${x} 600h22`} strokeWidth={20} />
            </g>
          ))
        )}
      </g>
      <g transform={`translate(0 ${bob - (p.hop ?? 0)}) rotate(${p.lean ?? 0} 150 470)`}>
        {look.longHair ? <path {...O} d="M88 150Q70 270 92 310H208Q230 270 212 150Z" fill={hair} /> : null}
        {action === "carry" ? <path {...O} d="M86 236Q10 210 -8 300Q-22 400 60 410Q110 400 112 300Z" fill="#B08A57" /> : null}
        {arm(-1, p.l, <HandItem kind={action === "cheer" || action === "carry" ? "none" : look.prop} />)}
        {(() => {
          const body = `M104 276Q150 252 196 276L${look.robe ? 236 : 226} ${hem}Q150 ${hem + 18} ${look.robe ? 64 : 74} ${hem}Z`;
          return (
            <>
              <path d={body} fill={look.outfit} {...O} />
              <path d={body} fill="#000000" opacity={0.16} clipPath={`url(#r${id})`} />
              <path d={`M${look.robe ? 68 : 78} ${hem - 16}Q150 ${hem + 2} ${look.robe ? 232 : 222} ${hem - 16}`} fill="none" stroke={trim} strokeWidth={11} />
              <path d="M91 382Q150 396 209 382" fill="none" stroke={ink} strokeWidth={20} />
              <path d="M93 382Q150 396 207 382" fill="none" stroke={trim} strokeWidth={10} />
              <g stroke={trim} strokeWidth={7} strokeLinecap="round">
                {[306, 332, 358].map((y) => (
                  <path key={y} d={`M134 ${y}H166`} />
                ))}
              </g>
            </>
          );
        })()}
        {arm(1, p.r, <HandItem kind={held ?? act.held} />, p.swing)}

        <g transform={`rotate(${Math.sin(t * 1.6) * (talking ? 2.4 : 0.8) + (p.shake ?? 0)} 150 250)`}>
          <circle cx={88} cy={186} r={13} fill={skin} {...O} />
          <circle cx={212} cy={186} r={13} fill={skin} {...O} />
          <path d="M90 160Q90 104 150 104Q210 104 210 160Q212 258 150 258Q88 258 90 160Z" fill={skin} {...O} />
          <path d="M150 104Q210 104 210 160Q212 258 150 258Z" fill="#000000" opacity={0.07} />
          {look.hat === "none" || !look.hat ? (
            <path {...O} d="M86 166Q78 92 150 88Q222 92 214 166Q202 128 150 126Q98 128 86 166Z" fill={hair} />
          ) : null}
          {beard === "full" ? <path {...O} d="M88 184Q116 218 150 208Q184 218 212 184Q214 292 150 300Q86 292 88 184Z" fill={hair} /> : null}
          {beard === "goatee" ? <path {...O} d="M128 240Q150 230 172 240Q168 288 150 296Q132 288 128 240Z" fill={hair} /> : null}
          {beard === "whiskers" ? (
            <path {...O} d="M86 168Q76 250 116 262Q112 232 124 222Q138 208 150 216Q162 208 176 222Q188 232 184 262Q224 250 214 168L202 176Q200 214 178 208Q164 198 150 208Q136 198 122 208Q100 214 98 176Z" fill={hair} />
          ) : null}
          {beard === "goatee" || beard === "mustache" ? <path d="M114 220Q134 204 150 214Q166 204 186 220" fill="none" stroke={hair} strokeWidth={11} strokeLinecap="round" /> : null}
          {mood === "shocked" ? (
            <ellipse cx={150} cy={234} rx={17} ry={19} fill="#5B1A16" stroke={ink} strokeWidth={5} />
          ) : open > 0 ? (
            <ellipse cx={150} cy={232} rx={14 + open * 3} ry={3 + open * 13} fill="#5B1A16" stroke={ink} strokeWidth={4} />
          ) : (
            <path d={mood === "happy" ? "M134 228Q150 242 166 228" : mood === "worried" ? "M136 236Q150 226 164 236" : "M138 232H162"} fill="none" stroke={beard === "full" ? "#1A100A" : ink} strokeWidth={6} strokeLinecap="round" />
          )}
          <path d="M150 182Q162 200 148 203" fill="none" stroke={ink} strokeWidth={4} strokeLinecap="round" />
          {[124, 176].map((x) => (
            <g key={x}>
              {mood === "shocked" ? <ellipse cx={x} cy={170} rx={19} ry={22} fill="#FFFFFF" stroke={ink} strokeWidth={5} /> : null}
              <ellipse cx={x} cy={172} rx={8} ry={11 * blink} fill={ink} />
            </g>
          ))}
          <g stroke={ink} strokeWidth={6} strokeLinecap="round">
            <path d={`M110 ${browY - brow}L136 ${browY + brow}`} />
            <path d={`M190 ${browY - brow}L164 ${browY + brow}`} />
          </g>
          {look.collar ? (
            <path {...O} strokeWidth={5} d="M92 262Q104 250 116 264Q128 250 140 264Q152 250 164 264Q176 250 188 264Q200 250 210 262Q206 290 150 292Q94 290 92 262Z" fill="#F6F3EC" />
          ) : null}
          <Hat kind={look.hat} color={look.hatColor ?? look.outfit} />
        </g>
      </g>
    </svg>
  );
};

/** Slides a child up from below with a small bounce. */
export const PopIn: React.FC<{ from?: number; children: React.ReactNode; style?: React.CSSProperties }> = ({ from = 0, children, style }) => {
  const frame = useCurrentFrame();
  const t = interpolate(frame, [from, from + 7, from + 11], [0, 1.06, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return <div style={{ ...style, opacity: Math.min(1, t * 2), scale: String(0.6 + 0.4 * t), transformOrigin: "50% 100%" }}>{children}</div>;
};
