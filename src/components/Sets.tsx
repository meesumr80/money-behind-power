import { ink } from "../brand";

export const O = { stroke: ink, strokeWidth: 5, strokeLinejoin: "round", strokeLinecap: "round" } as const;

export const Cloud: React.FC<{ x: number; y: number; s?: number; fill?: string }> = ({ x, y, s = 1, fill = "#F7F3EA" }) => (
  <path transform={`translate(${x} ${y}) scale(${s})`} d="M40 120Q-10 118 4 74Q16 40 60 50Q78 0 136 12Q176 20 184 56Q238 44 250 86Q256 120 214 120Z" fill={fill} stroke="#8A8378" strokeWidth={4} />
);

export const Interior: React.FC<{ wall: string; floor: string; children: React.ReactNode }> = ({ wall, floor, children }) => (
  <>
    <rect width={1920} height={1080} fill={wall} />
    {children}
    <rect {...O} x={-10} y={850} width={1940} height={240} fill={floor} />
  </>
);

const SPANISH = "#C23A2B";

export const Galleon: React.FC<{ x: number; y: number; t: number; s?: number; flag?: string; rock?: number }> = ({ x, y, t, s = 1, flag = SPANISH, rock = 1 }) => (
  <g transform={`translate(${x} ${y + Math.sin(t * 1.4 + x) * 6 * rock}) scale(${s}) rotate(${Math.sin(t + x) * 1.2 * rock} 250 180)`}>
    <g {...O}>
      <path d="M250 -130V190M110 -70V190M390 -60V190" strokeWidth={12} />
      <path d={`M250 -164Q280 ${-180 + Math.sin(t * 6) * 8} 316 -164V-130Q280 ${-146 + Math.sin(t * 6) * 8} 250 -130Z`} fill={flag} />
      <path d="M180 -110Q250 -80 322 -110Q340 -20 322 60Q250 84 180 60Q196 -20 180 -110Z" fill="#F4EBD6" />
      <path d="M62 -50Q110 -30 160 -50Q170 20 160 80Q110 96 62 80Q72 20 62 -50Z" fill="#F4EBD6" />
      <path d="M342 -40Q390 -22 440 -40Q450 20 440 80Q390 96 342 80Q352 20 342 -40Z" fill="#F4EBD6" />
      {flag === SPANISH ? <path d="M250 -70V30M214 -24H286" stroke={SPANISH} strokeWidth={15} /> : null}
      <path d="M-20 130Q60 190 250 180Q420 180 520 100L470 270Q250 320 60 270Z" fill="#8B5A32" />
      <path d="M20 200Q250 240 496 180" fill="none" stroke="#E9B82E" strokeWidth={8} />
    </g>
  </g>
);

const Waves: React.FC<{ y: number; t: number; amp?: number; fill: string; speed?: number }> = ({ y, t, amp = 14, fill, speed = 30 }) => (
  <path {...O} d={`M${-320 + ((t * speed) % 160)} ${y}${`q40 ${-amp * 2} 80 0t80 0`.repeat(15)}V1120H-320Z`} fill={fill} />
);

export const Sea: React.FC<{ t: number; kind: "sea" | "storm" | "raid" }> = ({ t, kind }) => {
  const dark = kind === "storm";
  const flash = dark && (t % 3.1 < 0.1 || (t % 3.1 > 0.2 && t % 3.1 < 0.28));
  return (
    <>
      <rect width={1920} height={1080} fill={flash ? "#C9D2DC" : dark ? "#4A5563" : kind === "raid" ? "#F2C48B" : "#BFD9EA"} />
      {[0, 1, 2, 3].map((i) => (
        <Cloud key={i} x={i * 520 - 60 + t * (dark ? 40 : 8)} y={60 + (i % 2) * 70} s={dark ? 1.5 : 1} fill={dark ? "#6E7986" : "#F7F3EA"} />
      ))}
      {kind === "raid" ? <path {...O} d="M-10 520Q200 380 520 440T1100 470T1930 380V640H-10Z" fill="#7C9A62" /> : null}
      <Waves y={560} t={t} amp={dark ? 26 : 10} fill={dark ? "#34506B" : "#5A9BCB"} speed={dark ? 60 : 18} />
      {kind === "sea" ? [140, 700, 1260].map((x) => <Galleon key={x} x={x + t * 14} y={430} t={t} s={0.6} />) : null}
      {kind === "raid" ? <Galleon x={1230} y={450} t={t} s={0.85} rock={0.2} /> : null}
      <Waves y={740} t={t + 2} amp={dark ? 34 : 14} fill={dark ? "#2A4460" : "#3F83BD"} speed={dark ? 90 : 30} />
      {kind === "sea" ? [-60, 900].map((x) => <Galleon key={x} x={x + t * 24} y={600} t={t} s={1.05} />) : null}
      {dark ? <Galleon x={640 + t * 10} y={560} t={t * 1.6} s={1.15} rock={7} /> : null}
      {kind === "raid" ? [-60, 480].map((x) => <Galleon key={x} x={x + t * 34} y={590 + x / 12} t={t} flag="#E8842C" />) : null}
      <Waves y={930} t={t + 4} amp={dark ? 40 : 18} fill={dark ? "#213850" : "#2F6EA6"} speed={dark ? 120 : 44} />
      {dark ? (
        <g stroke="#B8C6D6" strokeWidth={4} opacity={0.6}>
          {Array.from({ length: 60 }, (_, i) => {
            const y = (i * 211 + t * 1500) % 1200;
            return <path key={i} d={`M${((i * 337) % 2100) - y * 0.25} ${y}l-16 64`} />;
          })}
        </g>
      ) : null}
    </>
  );
};

export const Deck: React.FC<{ t: number }> = ({ t }) => (
  <>
    <rect width={1920} height={1080} fill="#BFD9EA" />
    <Cloud x={200 + t * 10} y={120} />
    <Cloud x={1300 + t * 7} y={70} s={0.9} />
    <g transform={`translate(0 ${Math.sin(t * 1.3) * 14})`}>
      <Waves y={600} t={t} fill="#3F83BD" />
    </g>
    <g {...O}>
      <path d="M960 -20V860" strokeWidth={54} />
      <path d="M960 -20V860" stroke="#8B5A32" strokeWidth={42} />
      <path d="M420 -20Q960 70 1500 -20Q1540 120 1490 230Q960 300 430 230Q380 120 420 -20Z" fill="#F4EBD6" />
      <path d="M-10 690H1930M-10 850H1930" strokeWidth={30} />
      <path d="M-10 690H1930" stroke="#8B5A32" strokeWidth={20} />
      {Array.from({ length: 13 }, (_, i) => (
        <rect key={i} x={i * 160 - 10} y={700} width={26} height={150} fill="#A9744A" />
      ))}
      <rect x={-10} y={850} width={1940} height={240} fill="#A9744A" />
      {Array.from({ length: 6 }, (_, i) => (
        <path key={i} d={`M-10 ${890 + i * 38}H1930`} strokeWidth={3} stroke="#6E4627" />
      ))}
    </g>
  </>
);

export const Flame: React.FC<{ x: number; y: number; s?: number; t: number }> = ({ x, y, s = 1, t }) => {
  const w = Math.sin(t * 11 + x) * 12;
  return (
    <g transform={`translate(${x} ${y}) scale(${s} ${s * (1 + Math.sin(t * 9 + x) * 0.1)})`}>
      <path {...O} d={`M-60 0Q-96 -80 ${-30 + w} -150Q-20 -110 ${4 + w} -200Q64 -130 46 -90Q78 -100 62 0Z`} fill="#F0862E" />
      <path d={`M-30 0Q-46 -50 ${w / 2} -110Q44 -50 28 0Z`} fill="#FFD75A" />
    </g>
  );
};

export const Mine: React.FC<{ t: number }> = ({ t }) => (
  <>
    <defs>
      <radialGradient id="torchlight" cx=".5" cy=".45" r=".6">
        <stop offset="0" stopColor="#A06B42" />
        <stop offset=".55" stopColor="#5F3F2C" />
        <stop offset="1" stopColor="#2A1C16" />
      </radialGradient>
    </defs>
    <rect width={1920} height={1080} fill="url(#torchlight)" />
    <path {...O} d="M-10 -10H1930V250Q1740 120 1500 190Q1280 90 960 150Q640 80 420 180Q180 110 -10 260Z" fill="#33231B" />
    {Array.from({ length: 16 }, (_, i) => (
      <path
        key={i}
        d={`M${90 + ((i * 397) % 1760)} ${270 + ((i * 173) % 460)}l${24 + (i % 3) * 12} -16l20 22l-26 16Z`}
        fill="#D9E0E8"
        stroke={ink}
        strokeWidth={4}
        opacity={0.55 + 0.45 * Math.sin(t * 2.4 + i * 1.9)}
      />
    ))}
    {[170, 1680].map((x) => (
      <g key={x} {...O}>
        <rect x={x} y={150} width={66} height={740} fill="#8B5A32" />
        <path d={`M${x + 22} 190V840M${x + 46} 220V800`} strokeWidth={3} />
      </g>
    ))}
    <rect {...O} x={110} y={120} width={1700} height={62} fill="#8B5A32" />
    {[520, 1400].map((x) => (
      <g key={x}>
        <circle cx={x} cy={400} r={130 + Math.sin(t * 8 + x) * 8} fill="#FFC766" opacity={0.16} />
        <path {...O} d={`M${x} 480V410`} strokeWidth={20} />
        <Flame x={x} y={412} s={0.42} t={t} />
      </g>
    ))}
    <path {...O} d="M-10 880Q300 840 700 872T1930 856V1090H-10Z" fill="#4A3427" />
  </>
);

const House: React.FC<{ x: number; y: number; w: number; h: number; wall: string; roof: string; stepped?: boolean }> = ({ x, y, w, h, wall, roof, stepped }) => (
  <g {...O} transform={`translate(${x} ${y - h})`}>
    <rect width={w} height={h} fill={wall} />
    {stepped ? (
      <path d={`M-6 0H${w + 6}V-34H${w * 0.82}V-74H${w * 0.66}V-114H${w * 0.34}V-74H${w * 0.18}V-34H-6Z`} fill={roof} />
    ) : (
      <path d={`M-16 0L${w / 2} -96L${w + 16} 0Z`} fill={roof} />
    )}
    {[0.2, 0.6].flatMap((cx) =>
      [0.12, 0.46].map((cy) => <rect key={`${cx}${cy}`} x={w * cx} y={h * cy} width={w * 0.2} height={h * 0.2} fill="#4F6E8E" strokeWidth={4} />),
    )}
    <rect x={w * 0.38} y={h * 0.74} width={w * 0.24} height={h * 0.26} fill="#6E4627" />
  </g>
);

export const Market: React.FC = () => (
  <>
    <rect width={1920} height={1080} fill="#CFE0E6" />
    <Cloud x={620} y={50} />
    <House x={-40} y={800} w={300} h={480} wall="#F1E7D0" roof="#B4532F" />
    <House x={270} y={800} w={260} h={390} wall="#E4C48F" roof="#8E3F28" />
    <House x={1380} y={800} w={270} h={410} wall="#EAD7B4" roof="#B4532F" />
    <House x={1660} y={800} w={310} h={500} wall="#D9A877" roof="#8E3F28" />
    <g {...O}>
      <path d="M760 800V460L960 290L1160 460V800Z" fill="#E9DCC0" />
      <path d="M910 800V660A50 50 0 0 1 1010 660V800Z" fill="#6E4627" />
      <circle cx={960} cy={510} r={54} fill="#4F6E8E" />
      <path d="M960 290V210M930 240H990" strokeWidth={12} />
    </g>
    <path {...O} d="M-10 790H1930V1090H-10Z" fill="#C9B48C" />
    {[300, 1330].map((x) => (
      <g key={x} {...O} transform={`translate(${x} 560)`}>
        <path d="M10 80V270M280 80V270" strokeWidth={14} />
        <path d="M-16 90L26 0H264L306 90Z" fill="#F4EBD6" />
        {[0, 1, 2].map((i) => (
          <path key={i} d={`M${14 + i * 94} 90L${40 + i * 80} 0H${78 + i * 80}L${62 + i * 94} 90Z`} fill="#C23A2B" strokeWidth={3} />
        ))}
        <rect x={-6} y={200} width={302} height={70} fill="#A9744A" />
        {[40, 100, 160, 220].map((c) => (
          <ellipse key={c} cx={c} cy={194} rx={30} ry={18} fill={x < 900 ? "#C98A45" : "#5D8A4C"} strokeWidth={4} />
        ))}
      </g>
    ))}
  </>
);

export const Burning: React.FC<{ t: number }> = ({ t }) => (
  <>
    <defs>
      <linearGradient id="firesky" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#3A2230" />
        <stop offset=".75" stopColor="#D4622F" />
      </linearGradient>
    </defs>
    <rect width={1920} height={1080} fill="url(#firesky)" />
    {[0, 1, 2].map((i) => (
      <Cloud key={i} x={i * 640 + t * 22} y={40 + i * 40} s={1.5} fill="#54404A" />
    ))}
    {[0, 1, 2, 3, 4, 5].map((i) => (
      <g key={i}>
        <House x={i * 330 - 30} y={820} w={270} h={330 + ((i * 70) % 170)} wall={["#8C5A48", "#7A4E44", "#99694C"][i % 3]} roof="#4E2A26" stepped />
        <Flame x={i * 330 + 60} y={820 - 330 - ((i * 70) % 170)} s={0.95 + (i % 2) * 0.35} t={t} />
        <Flame x={i * 330 + 190} y={830} s={0.7} t={t + i} />
      </g>
    ))}
    <path {...O} d="M-10 810H1930V1090H-10Z" fill="#6B4A3C" />
    {Array.from({ length: 24 }, (_, i) => (
      <circle key={i} cx={(i * 283 + t * 40) % 1920} cy={1000 - ((t * 170 + i * 131) % 1000)} r={4 + (i % 3) * 2} fill="#FFC24A" />
    ))}
  </>
);

export const Camp: React.FC<{ t: number }> = ({ t }) => (
  <>
    <rect width={1920} height={1080} fill="#A9B4BC" />
    {[0, 1, 2, 3].map((i) => (
      <Cloud key={i} x={i * 520 - 80 + t * 12} y={50 + (i % 2) * 80} s={1.3} fill="#8E99A3" />
    ))}
    <path {...O} d="M-10 620Q500 540 980 600T1930 570V1090H-10Z" fill="#7B8A5C" />
    {[90, 640, 1230, 1620].map((x, i) => (
      <g key={x} {...O} transform={`translate(${x} ${430 + (i % 2) * 50}) scale(${1 + (i % 2) * 0.15})`}>
        <path d="M0 290L170 0L340 290Z" fill={i % 2 ? "#D9C79C" : "#E9DCC0"} />
        <path d="M120 290L170 60L220 290Z" fill="#5A4632" />
        <path d="M170 0V-110" strokeWidth={10} />
        <path d={`M170 -110Q210 ${-126 + Math.sin(t * 5 + i) * 10} 256 -104V-58Q210 ${-78 + Math.sin(t * 5 + i) * 10} 170 -62Z`} fill={SPANISH} />
      </g>
    ))}
    <path {...O} d="M-10 800Q600 760 1200 792T1930 780V1090H-10Z" fill="#8A7350" />
    <path d="M200 900q60 -18 120 0M900 1040q80 -20 160 0M1480 890q60 -18 120 0" stroke="#6B5638" strokeWidth={8} fill="none" strokeLinecap="round" />
  </>
);

export const Study: React.FC<{ t: number }> = ({ t }) => (
  <Interior wall="#5E6B5A" floor="#7C5636">
    <g {...O}>
      <rect x={120} y={120} width={520} height={730} fill="#7A4E2C" />
      {[0, 1, 2, 3].map((r) => (
        <g key={r}>
          {Array.from({ length: 9 }, (_, i) => {
            const d = (i * 37 + r * 11) % 30;
            return <rect key={i} x={142 + i * 53} y={146 + r * 176 + d} width={44} height={144 - d} fill={["#7A2E22", "#2F5FAE", "#B88A3A", "#4F8A4C", "#4A3A52"][(i * 2 + r) % 5]} strokeWidth={4} />;
          })}
          <path d={`M120 ${294 + r * 176}H640`} strokeWidth={12} />
        </g>
      ))}
      <path d="M860 560V270A110 110 0 0 1 1080 270V560Z" fill="#BFD9EA" strokeWidth={14} />
      <path d="M970 160V560M860 360H1080" strokeWidth={6} />
      <rect x={1330} y={620} width={470} height={34} fill="#8B5A32" />
      <path d="M1370 654V850M1760 654V850" strokeWidth={24} />
      <path d="M1400 612L1560 596L1590 618L1430 634Z" fill="#F4EBD6" />
      <rect x={1680} y={540} width={34} height={80} fill="#F4F1EA" />
    </g>
    <circle cx={1697} cy={505} r={90 + Math.sin(t * 7) * 6} fill="#FFD98A" opacity={0.25} />
    <Flame x={1697} y={542} s={0.26} t={t} />
  </Interior>
);

export const China: React.FC<{ t: number }> = ({ t }) => (
  <Interior wall="#D9B45A" floor="#8E3B2E">
    <path {...O} d="M-10 -10H1930V110Q960 170 -10 110Z" fill="#2E6B5A" />
    <g {...O}>
      <rect x={620} y={210} width={680} height={440} fill="#F1E2B8" strokeWidth={14} />
      <path d="M640 560Q760 380 860 500Q960 300 1080 480Q1180 400 1280 560V630H640Z" fill="#7FA79A" />
      <circle cx={1180} cy={300} r={42} fill="#D8392B" />
    </g>
    {[130, 440, 1400, 1710].map((x) => (
      <g key={x} {...O}>
        <rect x={x} y={120} width={90} height={730} fill="#B3302A" />
        <rect x={x - 16} y={804} width={122} height={48} fill="#E9DCC0" />
        <rect x={x - 10} y={150} width={110} height={34} fill="#E9B82E" />
      </g>
    ))}
    {[330, 1600].map((x) => (
      <g key={x} {...O} transform={`rotate(${Math.sin(t * 1.5 + x) * 3} ${x} 110)`}>
        <path d={`M${x} 110V210M${x} 340V400`} />
        <ellipse cx={x} cy={275} rx={62} ry={68} fill="#D8392B" />
        <path d={`M${x - 24} 212H${x + 24}M${x - 24} 338H${x + 24}`} stroke="#E9B82E" strokeWidth={14} />
      </g>
    ))}
  </Interior>
);

export const Snow: React.FC<{ t: number }> = ({ t }) => (
  <>
    <rect width={1920} height={1080} fill="#B9CDDA" />
    <path {...O} d="M-10 560L220 300L420 480L700 240L980 520L1260 280L1520 500L1740 330L1930 520V760H-10Z" fill="#E8EFF4" />
    <path d="M220 300L420 480L360 560L260 470ZM700 240L980 520L860 600L740 430ZM1260 280L1520 500L1400 580L1300 430Z" fill="#A9BFCE" />
    <rect x={-10} y={600} width={1940} height={180} fill="#4E7F9C" stroke={ink} strokeWidth={5} />
    {[120, 620, 1180, 1640].map((x, i) => (
      <path key={x} {...O} d={`M${x + Math.sin(t + i) * 8} 690l40 -44l70 10l54 34Z`} fill="#F4F8FA" />
    ))}
    <path {...O} d="M-10 770Q500 720 1000 770T1930 750V1090H-10Z" fill="#F4F8FA" />
    {Array.from({ length: 90 }, (_, i) => (
      <circle key={i} cx={(((i * 211 - t * (120 + (i % 5) * 40)) % 1960) + 1960) % 1960} cy={(i * 149 + t * (170 + (i % 4) * 60)) % 1100} r={4 + (i % 4) * 2} fill="#FFFFFF" />
    ))}
  </>
);
