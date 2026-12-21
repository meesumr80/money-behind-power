import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { fonts, ink, paper } from "../brand";
import type { SetName } from "../types";
import { Countryside, Hall, Parliament, Railway, Rain, Street } from "./SetsEurope";
import { DryField, Durbar, Fort, Office, Riverside, Tent } from "./SetsIndia";
import { Burning, Camp, China, Cloud, Deck, Galleon, Interior, Market, Mine, O, Sea, Snow, Study } from "./Sets";

export const Paper: React.FC<{ color?: string; children?: React.ReactNode }> = ({ color = paper, children }) => (
  <AbsoluteFill style={{ backgroundColor: color }}>{children}</AbsoluteFill>
);

const Harbor: React.FC<{ t: number }> = ({ t }) => (
  <>
    <rect width={1920} height={1080} fill="#BFD9EA" />
    <Cloud x={220 + t * 8} y={90} />
    <Cloud x={1240 + t * 5} y={150} s={0.8} />
    <path {...O} d="M-10 430Q260 330 620 420T1300 400T1930 380V700H-10Z" fill="#8DB08A" />
    <g {...O} transform="translate(1290 210)">
      <rect x={0} y={70} width={130} height={260} fill="#E9DCC0" />
      <path d="M-14 70L65 0L144 70Z" fill="#B4532F" />
      <rect x={130} y={150} width={330} height={180} fill="#F1E7D0" />
      <path d="M116 150L160 96H430L474 150Z" fill="#B4532F" />
      {[170, 250, 330, 410].map((x) => (
        <path key={x} d={`M${x} 250V212A17 17 0 0 1 ${x + 34} 212V250Z`} fill="#4F6E8E" strokeWidth={4} />
      ))}
      <path d="M46 160V130A19 19 0 0 1 84 130V160Z" fill="#4F6E8E" strokeWidth={4} />
    </g>
    <rect x={-10} y={540} width={1940} height={550} fill="#3F83BD" stroke={ink} strokeWidth={5} />
    <g fill="none" stroke="#9CC9EA" strokeWidth={5} strokeLinecap="round">
      {Array.from({ length: 16 }, (_, i) => {
        const x = ((i * 367) % 1900) + Math.sin(t * 1.5 + i) * 14;
        const y = 580 + ((i * 97) % 240);
        return <path key={i} d={`M${x} ${y}q28 -14 56 0q28 14 56 0`} />;
      })}
    </g>
    <Galleon x={360} y={420} t={t} />
    <rect {...O} x={-10} y={850} width={1940} height={240} fill="#A9744A" />
    {Array.from({ length: 11 }, (_, i) => (
      <path key={i} d={`M${i * 190 + 60} 850L${i * 190 + 20} 1080`} stroke="#6E4627" strokeWidth={4} />
    ))}
  </>
);

const Palace = () => (
  <Interior wall="#8E2F33" floor="#C9B48C">
    {[90, 1650].map((x) => (
      <g key={x} {...O}>
        <rect x={x + 20} y={110} width={140} height={740} fill="#E6D9BC" />
        <rect x={x} y={70} width={180} height={50} fill="#F1E7D0" />
        <rect x={x} y={800} width={180} height={50} fill="#F1E7D0" />
        <path d={`M${x + 62} 130V790M${x + 118} 130V790`} stroke="#B9A67E" strokeWidth={4} />
      </g>
    ))}
    {[430, 1250].map((x) => (
      <g key={x} {...O}>
        <path d={`M${x} 560V260A120 120 0 0 1 ${x + 240} 260V560Z`} fill="#BFD9EA" strokeWidth={12} />
        <path d={`M${x + 120} 140V560M${x} 350H${x + 240}`} strokeWidth={6} />
      </g>
    ))}
    <g {...O}>
      <path d="M850 850V300Q960 190 1070 300V850Z" fill="#E9B82E" />
      <path d="M880 850V330Q960 250 1040 330V850Z" fill="#6B1F2A" />
      <circle cx={960} cy={236} r={22} fill="#E9B82E" />
    </g>
  </Interior>
);

const Bank = () => (
  <Interior wall="#B9A27C" floor="#7C5636">
    <g {...O}>
      <rect x={180} y={150} width={520} height={430} fill="#7A4E2C" />
      {[0, 1, 2].map((r) =>
        Array.from({ length: 9 }, (_, i) => (
          <rect key={`${r}${i}`} x={200 + i * 53} y={176 + r * 136 + ((i * 37) % 24)} width={44} height={104 - ((i * 37) % 24)} fill={["#7A2E22", "#2F5FAE", "#4F8A4C", "#E9B82E"][(i + r) % 4]} strokeWidth={4} />
        )),
      )}
      <path d="M180 288H700M180 424H700" strokeWidth={9} />
    </g>
    <g {...O}>
      <rect x={1240} y={170} width={440} height={300} fill="#F1E7D0" strokeWidth={14} />
      <path d="M1290 400L1370 330L1440 362L1530 260L1630 300" fill="none" stroke="#D8392B" strokeWidth={10} />
    </g>
    <g {...O}>
      <rect x={720} y={640} width={480} height={36} fill="#8B5A32" />
      <path d="M750 676V850M1170 676V850" strokeWidth={22} />
      {Array.from({ length: 12 }, (_, i) => (
        <ellipse key={i} cx={840 + Math.floor(i / 4) * 84} cy={630 - (i % 4) * 17} rx={34} ry={11} fill="#E9B82E" strokeWidth={4} />
      ))}
    </g>
  </Interior>
);

/** The mountain at sunset, or in daylight. */
const Mountains: React.FC<{ t: number; day?: boolean }> = ({ t, day }) => (
  <>
    <defs>
      <linearGradient id={day ? "noon" : "dusk"} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor={day ? "#6FAED6" : "#E08A56"} />
        <stop offset=".6" stopColor={day ? "#D5E8EE" : "#F2C48B"} />
      </linearGradient>
    </defs>
    <rect width={1920} height={1080} fill={day ? "url(#noon)" : "url(#dusk)"} />
    <Cloud x={180 + t * 6} y={80} fill={day ? "#FFFFFF" : "#FBE3C8"} />
    <Cloud x={1480 + t * 4} y={130} s={0.85} fill={day ? "#FFFFFF" : "#FBE3C8"} />
    <path {...O} d="M-10 620L240 420L430 560L640 440L860 640H-10Z" fill={day ? "#A9A48F" : "#B58A6A"} />
    <path {...O} d="M1120 640L1400 400L1600 540L1760 430L1930 560V700H1120Z" fill={day ? "#A9A48F" : "#B58A6A"} />
    <path {...O} d="M480 720L820 300Q960 160 1090 300L1450 720Z" fill={day ? "#B8684A" : "#A34E35"} />
    <path d="M960 210Q1030 220 1090 300L1450 720H1100L1010 470Z" fill="#000000" opacity={0.14} />
    <path {...O} d="M-10 700Q480 610 960 690T1930 660V1090H-10Z" fill={day ? "#B9B27A" : "#C6A46E"} />
    {[300, 420, 1440, 1560].map((x, i) => (
      <g key={x} {...O} transform={`translate(${x} ${690 + (i % 2) * 26})`}>
        <rect width={84} height={64} fill="#F1E7D0" />
        <path d="M-10 0L42 -40L94 0Z" fill="#B4532F" />
        <rect x={32} y={26} width={22} height={38} fill="#6E4627" strokeWidth={4} />
      </g>
    ))}
  </>
);

const Stage: React.FC<{ t: number }> = ({ t }) => {
  const open = interpolate(t, [0, 0.8], [0, 1], { extrapolateRight: "clamp" });
  const x = (1 - Math.pow(1 - open, 3)) * 620;
  return (
    <>
      <defs>
        <radialGradient id="spot" cx=".5" cy=".5" r=".5">
          <stop offset="0" stopColor="#B4A48E" />
          <stop offset="1" stopColor="#2B2130" />
        </radialGradient>
      </defs>
      <rect width={1920} height={1080} fill="#2B2130" />
      <ellipse cx={960} cy={560} rx={760} ry={560} fill="url(#spot)" />
      <rect {...O} x={-10} y={920} width={1940} height={170} fill="#9A683F" />
      {Array.from({ length: 12 }, (_, i) => (
        <path key={i} d={`M${i * 176 + 40} 920L${(i * 176 + 40 - 960) * 1.15 + 960} 1080`} stroke="#6E4627" strokeWidth={4} />
      ))}
      {[-1, 1].map((side) => (
        <g key={side} transform={side === 1 ? "translate(1920 0) scale(-1 1)" : undefined}>
          <g {...O} transform={`translate(${-x} 0)`}>
            <path d="M-640 0H964Q900 420 964 950H-640Z" fill="#A9232D" />
            {[700, 790, 880].map((c) => (
              <path key={c} d={`M${c} 0Q${c - 40} 440 ${c + 6} 940`} fill="none" stroke="#7C1620" />
            ))}
          </g>
        </g>
      ))}
      <rect {...O} x={-10} y={-10} width={1940} height={86} fill="#A9232D" />
      {Array.from({ length: 15 }, (_, i) => (
        <ellipse key={i} {...O} cx={i * 137} cy={78} rx={68} ry={30} fill="#8A1A24" />
      ))}
    </>
  );
};

/** Illustrated places for skits and titles. People stand on y = GROUND. */
export const GROUND = 985;
export const SetBackdrop: React.FC<{ name: SetName }> = ({ name }) => {
  const { fps } = useVideoConfig();
  const t = useCurrentFrame() / fps;
  if (name === "paper") return <Paper />;
  return (
    <AbsoluteFill>
      <svg viewBox="0 0 1920 1080" width="100%" height="100%">
        {name === "harbor" ? <Harbor t={t} /> : null}
        {name === "palace" ? <Palace /> : null}
        {name === "bank" ? <Bank /> : null}
        {name === "mountains" || name === "highland" ? <Mountains t={t} day={name === "highland"} /> : null}
        {name === "sea" || name === "storm" || name === "raid" ? <Sea t={t} kind={name} /> : null}
        {name === "deck" ? <Deck t={t} /> : null}
        {name === "mine" ? <Mine t={t} /> : null}
        {name === "market" ? <Market /> : null}
        {name === "fire" ? <Burning t={t} /> : null}
        {name === "camp" ? <Camp t={t} /> : null}
        {name === "study" ? <Study t={t} /> : null}
        {name === "china" ? <China t={t} /> : null}
        {name === "snow" ? <Snow t={t} /> : null}
        {name === "hall" ? <Hall t={t} /> : null}
        {name === "parliament" || name === "commons" ? <Parliament commons={name === "commons"} /> : null}
        {name === "railway" ? <Railway t={t} /> : null}
        {name === "street" || name === "london" ? <Street london={name === "london"} /> : null}
        {name === "countryside" ? <Countryside t={t} /> : null}
        {name === "rain" ? <Rain t={t} /> : null}
        {name === "durbar" ? <Durbar /> : null}
        {name === "tent" ? <Tent t={t} /> : null}
        {name === "riverside" ? <Riverside t={t} /> : null}
        {name === "dryfield" ? <DryField t={t} /> : null}
        {name === "fort" || name === "fort-fire" ? <Fort t={t} burning={name === "fort-fire"} /> : null}
        {name === "office" ? <Office /> : null}
        {name === "stage" ? <Stage t={t} /> : null}
      </svg>
    </AbsoluteFill>
  );
};

/** Shown for any asset that isn't on disk yet, so drafts can be previewed early. */
export const MissingAsset: React.FC<{ file: string; label?: string }> = ({ file, label }) => (
  <Paper color="#C9C9C9">
    <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", textAlign: "center", color: ink, fontFamily: fonts.hand }}>
      <div style={{ border: `6px dashed ${ink}`, borderRadius: 28, padding: "50px 80px", maxWidth: 1300 }}>
        <div style={{ fontSize: 84 }}>Asset missing</div>
        <div style={{ marginTop: 16, fontSize: 44, overflowWrap: "anywhere" }}>{file}</div>
        {label ? <div style={{ marginTop: 12, fontSize: 44 }}>{label}</div> : null}
      </div>
    </AbsoluteFill>
  </Paper>
);
