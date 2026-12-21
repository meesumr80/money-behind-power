import { ink } from "../brand";

const O = { stroke: ink, strokeWidth: 6, strokeLinejoin: "round", strokeLinecap: "round" } as const;
const SILVER = "#D9DEE4";

export type Held = "coins" | "ledger" | "sword" | "spear" | "pickaxe" | "coin" | "ore" | "scroll" | "quill" | "torch" | "cloth" | "bread" | "pistol" | "rifle" | "none";
export type Action = "stand" | "talk" | "walk" | "carry" | "dig" | "count" | "write" | "give" | "take" | "point" | "raise" | "cheer" | "shrug" | "refuse";
type Pose = { r: number; l: number; lean?: number; hop?: number; step?: number; shake?: number; swing?: boolean };

/** What a person does with their body. Arm angles: 0 hangs down, 90 is straight out, 150 overhead. */
export const ACTIONS: Record<Action, { held?: Held; pose: (t: number) => Pose }> = {
  stand: { pose: (t) => ({ r: Math.sin(t * 2) * 3, l: 0 }) },
  talk: { pose: (t) => ({ r: 40 + Math.sin(t * 4) * 14, l: 0 }) },
  walk: { pose: (t) => ({ r: Math.sin(t * 7) * 16, l: -Math.sin(t * 7) * 16, hop: Math.abs(Math.sin(t * 7)) * 9, step: Math.sin(t * 7) * 24, lean: 3 }) },
  carry: { pose: (t) => ({ r: 14, l: 22, hop: Math.abs(Math.sin(t * 5)) * 8, step: Math.sin(t * 5) * 20, lean: 9 }) },
  dig: {
    held: "pickaxe",
    // Slow lift, fast strike.
    pose: (t) => {
      const p = (t * 0.85) % 1;
      const up = p < 0.65 ? p / 0.65 : p < 0.78 ? 1 - (p - 0.65) / 0.13 : 0;
      return { r: 62 + up * 88, l: 8, lean: 9 - up * 13, swing: true };
    },
  },
  count: { held: "coin", pose: (t) => ({ r: 58 + Math.abs(Math.sin(t * 5)) * 26, l: 12 }) },
  write: { held: "quill", pose: (t) => ({ r: 46 + Math.sin(t * 11) * 4 + Math.sin(t * 2) * 5, l: 10, lean: 2 }) },
  give: { held: "coin", pose: (t) => ({ r: 82 + Math.sin(t * 3) * 5, l: 0, lean: 3 }) },
  take: { pose: (t) => ({ r: 76 + Math.sin(t * 3 + 1) * 7, l: 0, lean: 2 }) },
  point: { pose: (t) => ({ r: 98 + Math.sin(t * 5) * 5, l: 6 }) },
  raise: { held: "coin", pose: (t) => ({ r: 138 + Math.sin(t * 4) * 7, l: 6 }) },
  cheer: { pose: (t) => ({ r: 142 + Math.sin(t * 8) * 12, l: 142 - Math.sin(t * 8) * 12, hop: Math.abs(Math.sin(t * 6)) * 24 }) },
  shrug: {
    pose: (t) => {
      const u = Math.max(0, Math.sin(t * 2));
      return { r: 34 + u * 30, l: 34 + u * 30 };
    },
  },
  refuse: { pose: (t) => ({ r: 88 + Math.sin(t * 7) * 12, l: 8, shake: Math.sin(t * 7) * 6, lean: -3 }) },
};

/** Something in a hand; the hand is at 0,0. */
export const HandItem: React.FC<{ kind?: Held }> = ({ kind }) => {
  switch (kind) {
    case "coins":
      return (
        <g {...O} transform="translate(0 8)">
          <path d="M-16 8Q-46 34 -38 62Q0 82 38 62Q46 34 16 8Z" fill="#9A6A3C" />
          <path d="M-18 8H18" strokeWidth={9} />
          <circle cx={0} cy={44} r={12} fill="#E9B82E" strokeWidth={4} />
        </g>
      );
    case "ledger":
      return (
        <g {...O} transform="translate(0 -18) rotate(-8)">
          <rect x={-40} y={-34} width={74} height={88} rx={5} fill="#7A2E22" />
          <path d="M-20 -12H16M-20 6H16" stroke="#E9B82E" strokeWidth={5} />
        </g>
      );
    case "sword":
      return (
        <g {...O}>
          <path d="M-7 -20L0 -190L7 -20Z" fill="#D5DBE2" />
          <path d="M-28 -18H28" strokeWidth={11} />
          <path d="M0 -14V22" strokeWidth={11} />
        </g>
      );
    case "pistol":
      return (
        <g {...O} transform="rotate(-96)">
          <path d="M-8 8L4 44L26 36L16 4Z" fill="#8B5E34" />
          <path d="M-12 -14H96V4H-12Z" fill="#6B737C" />
          <circle cx={22} cy={0} r={14} fill="#838C97" />
        </g>
      );
    case "rifle":
      return (
        <g {...O}>
          <path d="M0 150V-40" stroke="#8B5E34" strokeWidth={26} />
          <path d="M0 -40V-260" strokeWidth={13} />
          <path d="M0 -260V-320" stroke="#D5DBE2" strokeWidth={8} />
        </g>
      );
    case "spear":
      return (
        <g {...O}>
          <path d="M0 -300V190" strokeWidth={14} />
          <path d="M0 -300V190" stroke="#8B5E34" strokeWidth={6} />
          <path d="M0 -372L18 -304H-18Z" fill="#D5DBE2" />
        </g>
      );
    case "pickaxe":
      return (
        <g {...O}>
          <path d="M0 40V-150" strokeWidth={18} />
          <path d="M0 40V-150" stroke="#8B5E34" strokeWidth={9} />
          <path d="M-86 -118Q0 -190 86 -118Q0 -152 -86 -118Z" fill="#9AA3AD" />
        </g>
      );
    case "coin":
      return (
        <g {...O}>
          <circle cy={-30} r={34} fill={SILVER} />
          <path d="M-10 -30H10M0 -42V-18" strokeWidth={5} />
        </g>
      );
    case "ore":
      return (
        <g {...O} transform="translate(0 -30)">
          <path d="M-44 20L-34 -24L4 -42L42 -14L38 26L-8 38Z" fill="#7B706A" />
          <path d="M-18 -10L0 -22L12 -4L-4 10ZM14 8L28 2L26 18Z" fill="#E4EAF0" strokeWidth={4} />
        </g>
      );
    case "scroll":
      return (
        <g {...O} transform="translate(0 -30)">
          <path d="M-42 -62H42V58H-42Z" fill="#F4EBD6" />
          <path d="M-24 -38H24M-24 -18H24M-24 2H10" strokeWidth={5} />
          <circle cx={18} cy={34} r={14} fill="#C23A2B" strokeWidth={4} />
        </g>
      );
    case "quill":
      return <path {...O} strokeWidth={5} d="M0 14L10 -20Q-10 -90 50 -130Q66 -60 22 -18Z" fill="#F4F1EA" />;
    case "torch":
      return (
        <g {...O}>
          <path d="M0 30V-60" strokeWidth={20} />
          <path d="M0 30V-60" stroke="#8B5E34" strokeWidth={10} />
          <path d="M-30 -62Q-44 -110 -4 -156Q0 -124 22 -128Q44 -92 28 -62Z" fill="#F0862E" />
          <path d="M-12 -62Q-16 -92 4 -112Q22 -84 12 -62Z" fill="#FFD75A" stroke="none" />
        </g>
      );
    case "cloth":
      return (
        <g {...O}>
          <path d="M-52 -12Q0 -30 52 -12V104Q26 90 0 104Q-26 118 -52 104Z" fill="#C2467A" />
          <path d="M-52 20Q0 2 52 20M-52 70Q0 54 52 70" stroke="#F2C14E" fill="none" strokeWidth={7} />
        </g>
      );
    case "bread":
      return (
        <g {...O} transform="translate(0 -24)">
          <path d="M-52 24Q-60 -30 0 -30Q60 -30 52 24Z" fill="#C98A45" />
          <path d="M-22 -12L-12 8M2 -16L12 4M26 -10L34 8" strokeWidth={5} />
        </g>
      );
    default:
      return null;
  }
};

/** Things on the floor: stand on y = 0, centered on x = 0. `k` is how much there is, 0 to 1. */
export const FloorProp: React.FC<{ kind: string; k: number }> = ({ kind, k }) => {
  const scaled = (children: React.ReactNode) => (
    <g {...O} transform={`scale(${k})`}>
      {children}
    </g>
  );
  switch (kind) {
    case "coins": {
      // A heap: each row of coins is one shorter than the row below.
      const all = Array.from({ length: 9 }, (_, row) => Array.from({ length: 9 - row }, (_, i) => [(i - (8 - row) / 2) * 42 + ((row * 13) % 9), -14 - row * 25])).flat();
      return (
        <g {...O} strokeWidth={4}>
          {all.slice(0, Math.max(1, Math.round(all.length * k))).map(([x, y], i) => (
            <ellipse key={i} cx={x} cy={y} rx={34} ry={15} fill={i % 4 ? SILVER : "#F2F5F7"} />
          ))}
        </g>
      );
    }
    case "bills":
      return (
        <g {...O} strokeWidth={4}>
          {Array.from({ length: Math.max(1, Math.round(26 * k)) }, (_, i) => (
            <g key={i} transform={`translate(${Math.sin(i * 2.3) * 14} ${-i * 19}) rotate(${Math.sin(i * 3.1) * 4})`}>
              <path d="M-110 0L-84 -24H104L128 0Z" fill="#F4EBD6" />
              <path d="M-70 -9H40" stroke="#8A8378" />
              <circle cx={84} cy={-11} r={9} fill="#C23A2B" strokeWidth={3} />
            </g>
          ))}
        </g>
      );
    case "coin":
      return scaled(
        <g transform="translate(0 -170)">
          <circle r={165} fill={SILVER} strokeWidth={9} />
          <circle r={132} fill="none" strokeWidth={5} strokeDasharray="4 16" />
          <path d="M0 -84V84M-58 -26H58" strokeWidth={26} />
        </g>,
      );
    case "chest":
      return scaled(
        <>
          <path d="M-140 -134L-120 -230Q0 -270 120 -230L140 -134Z" fill="#A9744A" />
          {[-100, -50, 0, 50, 100].map((x) => (
            <ellipse key={x} cx={x} cy={-128} rx={36} ry={18} fill={SILVER} />
          ))}
          <rect x={-140} y={-120} width={280} height={120} fill="#8B5A32" />
          <path d="M-140 -70H140M-90 -120V0M90 -120V0" stroke="#E9B82E" strokeWidth={10} />
          <rect x={-22} y={-96} width={44} height={44} fill="#E9B82E" />
        </>,
      );
    case "crate":
      return scaled(
        <>
          <rect x={-110} y={-190} width={220} height={190} fill="#B98550" />
          <path d="M-110 -150H110M-110 -40H110M-110 0L110 -190" strokeWidth={8} />
        </>,
      );
    case "barrel":
      return scaled(
        <>
          <path d="M-72 0Q-108 -100 -72 -200H72Q108 -100 72 0Z" fill="#8B5A32" />
          <path d="M-84 -50H84M-84 -150H84" stroke="#9AA3AD" strokeWidth={14} />
        </>,
      );
    case "ore":
      return scaled(
        <>
          <path d="M-170 0L-140 -70L-84 -100L-40 -160L30 -150L84 -96L140 -74L170 0Z" fill="#7B706A" />
          <path d="M-90 -50L-60 -76L-40 -46ZM0 -110L34 -120L26 -84ZM64 -40L96 -60L104 -26ZM-20 -30L10 -50L16 -18Z" fill="#E4EAF0" strokeWidth={4} />
        </>,
      );
    case "bread":
      return scaled(
        <>
          <path d="M-140 0Q-170 -140 0 -140Q170 -140 140 0Z" fill="#C98A45" />
          <path d="M-70 -110L-44 -60M-6 -120L20 -66M58 -110L80 -64" strokeWidth={8} />
        </>,
      );
    case "cloth":
      return scaled(
        ["#C2467A", "#2F5FAE", "#E9B82E", "#4F8A4C"].map((c, i) => <rect key={c} x={-120 + (i % 2) * 12} y={-46 * (i + 1)} width={240} height={46} rx={20} fill={c} />),
      );
    case "vase":
      return scaled(
        <>
          <path d="M-40 0Q-110 -90 -56 -170Q-34 -200 -44 -240H44Q34 -200 56 -170Q110 -90 40 0Z" fill="#F4F8FA" />
          <path d="M-74 -90Q-30 -130 0 -90T74 -90M-50 -170Q0 -150 50 -170" fill="none" stroke="#2F5FAE" strokeWidth={11} />
        </>,
      );
    case "bench":
      return scaled(
        <>
          <path d="M-150 -220H150V-120H-150Z" fill="#7A4E2C" />
          <path d="M-130 -100V0M130 -100V0" strokeWidth={22} />
          <rect x={-165} y={-120} width={330} height={34} fill="#A9744A" />
        </>,
      );
    case "teachest":
      return scaled(
        <>
          <rect x={-120} y={-170} width={240} height={170} fill="#C99A5E" />
          <path d="M-120 -136H120M-120 -34H120" strokeWidth={6} />
          <path d="M-120 -170V0M120 -170V0" stroke="#7A4E2C" strokeWidth={12} />
          <path d="M-30 -60Q-66 -110 0 -122Q66 -110 30 -60Q0 -44 -30 -60ZM0 -122V-52" fill="#5D8A4C" />
        </>,
      );
    case "tortoise":
      return scaled(
        <>
          <path d="M-150 -50L-160 0H-104L-96 -50ZM70 -50L80 0H136L126 -50Z" fill="#8C8466" />
          <path d="M130 -70Q190 -90 196 -150Q206 -186 240 -176Q276 -166 266 -138Q256 -120 236 -122Q226 -50 140 -34Z" fill="#9A9272" />
          <circle cx={246} cy={-154} r={6} fill={ink} stroke="none" />
          <path d="M240 -134H262" strokeWidth={4} />
          <path d="M-184 -44Q-176 -200 -10 -210Q156 -200 164 -44Q-10 -14 -184 -44Z" fill="#6B6A4C" />
          <path d="M-120 -56L-96 -124L-40 -144L-10 -100L-30 -42M-96 -124L-120 -156M-40 -144L-30 -206M-10 -100L52 -108L92 -50M52 -108L76 -150L40 -200M76 -150L130 -130" fill="none" strokeWidth={5} />
        </>,
      );
    case "tiger":
      return scaled(
        <>
          <path d="M-250 0Q-262 -56 -200 -60H140Q196 -60 200 -20V0Z" fill="#C23A2B" />
          <path d="M140 -60V-12M-200 -60H150" strokeWidth={5} />
          <circle cx={190} cy={-64} r={34} fill="#EFC59F" />
          <path d="M158 -80Q190 -124 226 -80Z" fill="#2B2320" />
          <ellipse cx={196} cy={-50} rx={8} ry={10} fill="#5B1A16" strokeWidth={3} />
          <path d="M-190 -70V-170Q-190 -230 -110 -230H110Q160 -230 150 -160L140 -64H90L80 -130H-110L-130 -70Z" fill="#E8962E" />
          <path d="M-190 -190Q-270 -200 -260 -280" fill="none" strokeWidth={26} />
          <path d="M-190 -190Q-270 -200 -260 -280" fill="none" stroke="#E8962E" strokeWidth={14} />
          <path d="M96 -220Q90 -290 160 -290Q236 -288 232 -222Q226 -150 164 -150Q104 -152 96 -220Z" fill="#E8962E" />
          <circle cx={112} cy={-284} r={18} fill="#E8962E" />
          <circle cx={212} cy={-284} r={18} fill="#E8962E" />
          <path d="M128 -186Q164 -208 204 -186Q196 -152 164 -152Q134 -152 128 -186Z" fill="#FFFFFF" />
          <path d="M140 -184l8 16l8 -16l8 16l8 -16l8 16l8 -16" fill="none" strokeWidth={4} />
          <circle cx={144} cy={-232} r={8} fill={ink} stroke="none" />
          <circle cx={190} cy={-232} r={8} fill={ink} stroke="none" />
          <path d="M-140 -228V-180M-90 -228V-170M-40 -228V-180M10 -228V-170M60 -228V-180M166 -288V-258" strokeWidth={13} />
        </>,
      );
    case "peacock":
      return scaled(
        <>
          {Array.from({ length: 9 }, (_, i) => (
            <g key={i} transform={`translate(0 -250) rotate(${-80 + i * 20})`}>
              <path d="M0 0Q-34 -110 0 -190Q34 -110 0 0Z" fill="#2E8A7A" />
              <circle cy={-140} r={15} fill="#E9B82E" strokeWidth={4} />
              <circle cy={-140} r={6} fill="#2F5FAE" stroke="none" />
            </g>
          ))}
          <path d="M-120 -90V-280Q0 -360 120 -280V-90Z" fill="#E9B82E" />
          <path d="M-84 -100V-258Q0 -318 84 -258V-100Z" fill="#8E2F33" />
          <rect x={-150} y={-120} width={300} height={54} fill="#E9B82E" />
          <path d="M-130 -66V0M130 -66V0" strokeWidth={26} />
          <path d="M-130 -66V0M130 -66V0" stroke="#E9B82E" strokeWidth={14} />
          {[-100, -50, 0, 50, 100].map((x, i) => (
            <circle key={x} cx={x} cy={-93} r={11} fill={i % 2 ? "#D8392B" : "#2E9A6B"} strokeWidth={4} />
          ))}
        </>,
      );
    // An armchair on a dining table. Whoever is first in the cast sits on it.
    case "throne-back":
      return scaled(<path d="M-130 -200V-440Q-130 -520 0 -530Q130 -520 130 -440V-200Z" fill="#7A4E2C" />);
    case "throne":
      return scaled(
        <>
          <path d="M-250 -150V0M250 -150V0" strokeWidth={34} />
          <path d="M-250 -150V0M250 -150V0" stroke="#8B5A32" strokeWidth={22} />
          <rect x={-310} y={-176} width={620} height={30} fill="#A9744A" />
          <path d="M-150 -176V-300Q-150 -330 -120 -330H-96V-250H96V-330H120Q150 -330 150 -300V-176Z" fill="#7A4E2C" />
          <path d="M-100 -262Q0 -240 100 -262L118 -120Q80 -96 40 -120Q0 -96 -40 -120Q-80 -96 -118 -120Z" fill="#F4EBD6" />
          {[[-70, -210], [0, -196], [70, -210], [-44, -150], [44, -150]].map(([x, y]) => (
            <g key={`${x}${y}`} strokeWidth={3}>
              <circle cx={x} cy={y} r={14} fill="#C2467A" />
              <circle cx={x} cy={y} r={5} fill="#E9B82E" stroke="none" />
            </g>
          ))}
        </>,
      );
    case "scales":
      return scaled(
        <>
          <path d="M0 0V-300M-60 0H60" strokeWidth={18} />
          <path d="M-130 -270H130" strokeWidth={14} />
          {[-130, 130].map((x) => (
            <g key={x}>
              <path d={`M${x} -270L${x - 50} -150M${x} -270L${x + 50} -150`} strokeWidth={4} />
              <path d={`M${x - 64} -150H${x + 64}Q${x} -90 ${x - 64} -150Z`} fill={x < 0 ? SILVER : "#E9B82E"} />
            </g>
          ))}
        </>,
      );
    default:
      throw new Error(`Unknown floor prop "${kind}"`);
  }
};
