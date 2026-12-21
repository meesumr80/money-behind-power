import { ink } from "../brand";
import { Cloud, Flame, Interior, O } from "./Sets";

/** An arch with the scalloped edge of Mughal palaces. Springs from y = 0, standing on y = h. */
const cusped = (w: number, h: number) =>
  `M0 ${h}V0Q${w * 0.02} ${-w * 0.16} ${w * 0.14} ${-w * 0.14}Q${w * 0.15} ${-w * 0.3} ${w * 0.29} ${-w * 0.28}Q${w * 0.33} ${-w * 0.42} ${w * 0.5} ${-w * 0.5}Q${w * 0.67} ${-w * 0.42} ${w * 0.71} ${-w * 0.28}Q${w * 0.85} ${-w * 0.3} ${w * 0.86} ${-w * 0.14}Q${w * 0.98} ${-w * 0.16} ${w} 0V${h}Z`;

const Palm: React.FC<{ x: number; y: number; t: number; s?: number; dry?: boolean }> = ({ x, y, t, s = 1, dry }) => (
  <g {...O} transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M-12 0Q10 -150 -4 -300H14Q32 -150 18 0Z" fill="#9A7248" />
    <g transform={`rotate(${Math.sin(t * 1.3 + x) * 3} 4 -300)`} fill={dry ? "#A8894C" : "#4F8A4C"}>
      {[-165, -130, -80, -35, 0, 25].map((a) => (
        <path key={a} d="M0 0Q70 -54 150 10Q76 -8 0 12Z" transform={`translate(4 -300) rotate(${a})`} />
      ))}
    </g>
  </g>
);

/** A court hall: red sandstone, white arches, a garden behind. */
export const Durbar: React.FC = () => (
  <Interior wall="#B5563C" floor="#E4D3B0">
    <path d="M0 96H1920" stroke="#F1E2C4" strokeWidth={26} />
    {Array.from({ length: 24 }, (_, i) => (
      <path key={i} {...O} strokeWidth={3} d={`M${i * 82 + 10} 130l26 30l26 -30Z`} fill="#E9B82E" />
    ))}
    {[70, 520, 970, 1420].map((x) => (
      <g key={x} transform={`translate(${x} 400)`}>
        <path {...O} d={cusped(430, 450)} fill="#F4E8D0" />
        <path {...O} transform="translate(34 20)" d={cusped(362, 430)} fill="#BFDDE4" />
        <path {...O} strokeWidth={4} d="M36 340Q120 250 210 330T394 310V450H36Z" fill="#6FA065" />
        <path {...O} strokeWidth={4} d="M100 330q26 -150 52 0ZM280 330q26 -150 52 0Z" fill="#3F7A4C" />
      </g>
    ))}
    {[40, 490, 940, 1390, 1840].map((x) => (
      <g key={x} {...O}>
        <rect x={x + 8} y={380} width={44} height={470} fill="#F4E8D0" />
        <path d={`M${x - 4} 380L${x + 8} 340H${x + 52}L${x + 64} 380Z`} fill="#F4E8D0" />
        <rect x={x - 6} y={800} width={72} height={50} fill="#E9D8B4" />
      </g>
    ))}
  </Interior>
);

/** Inside an officer's tent. */
export const Tent: React.FC<{ t: number }> = ({ t }) => (
  <Interior wall="#E9DCC0" floor="#A8804E">
    {Array.from({ length: 11 }, (_, i) => (
      <path key={i} d={`M960 -120L${i * 260 - 440} 860H${i * 260 - 310}Z`} fill="#D9B98A" />
    ))}
    <path {...O} d="M760 850L900 250Q960 190 1020 250L1160 850Z" fill="#BFDDE4" />
    <path {...O} strokeWidth={4} d="M782 760Q960 700 1138 760L1160 850H760Z" fill="#8FB080" />
    <path {...O} d="M900 250Q850 560 700 850H760Q880 560 914 236ZM1020 250Q1070 560 1220 850H1160Q1040 560 1006 236Z" fill="#C9A26A" />
    {[300, 1600].map((x) => (
      <g key={x} {...O}>
        <path d={`M${x} 0V850`} strokeWidth={24} />
        <path d={`M${x} 0V850`} stroke="#9A683F" strokeWidth={14} />
        <path d={`M${x} 250q${Math.sin(t * 2) * 6} 20 0 44`} />
        <path d={`M${x - 24} 294H${x + 24}L${x + 18} 360H${x - 18}Z`} fill="#FFD75A" />
      </g>
    ))}
    <path {...O} d="M-10 850V790Q960 850 1930 790V850Z" fill="#8E2F33" />
  </Interior>
);

/** A river landing in Bengal. */
export const Riverside: React.FC<{ t: number }> = ({ t }) => (
  <>
    <rect width={1920} height={1080} fill="#F2D9A8" />
    <circle cx={1480} cy={210} r={76} fill="#F7B955" />
    <Cloud x={240 + t * 6} y={90} fill="#FBEBD0" />
    <Cloud x={900 + t * 4} y={150} s={0.8} fill="#FBEBD0" />
    <path {...O} d="M-10 560Q300 500 760 540T1930 510V700H-10Z" fill="#8FB080" />
    <g {...O} transform="translate(1180 300)">
      <rect x={0} y={90} width={360} height={170} fill="#F1E2C4" />
      <path d="M110 90Q96 -10 180 -40Q264 -10 250 90Z" fill="#F4E8D0" />
      <path d="M180 -40V-76" strokeWidth={8} />
      {[24, 270].map((x) => (
        <path key={x} d={`M${x} 90Q${x - 4} 44 ${x + 33} 30Q${x + 70} 44 ${x + 66} 90Z`} fill="#F4E8D0" />
      ))}
      {[30, 110, 190, 270].map((x) => (
        <path key={x} transform={`translate(${x} 160)`} d={cusped(60, 100)} fill="#9A5A3C" strokeWidth={4} />
      ))}
    </g>
    <Palm x={150} y={600} t={t} s={1.15} />
    <Palm x={320} y={580} t={t + 1} s={0.9} />
    <Palm x={1730} y={590} t={t + 2} s={1.1} />
    <rect x={-10} y={590} width={1940} height={240} fill="#5E9BB0" stroke={ink} strokeWidth={5} />
    <g fill="none" stroke="#B9DCE2" strokeWidth={5} strokeLinecap="round">
      {Array.from({ length: 13 }, (_, i) => (
        <path key={i} d={`M${((i * 331) % 1860) + Math.sin(t * 1.4 + i) * 14} ${620 + ((i * 53) % 170)}q28 -12 56 0q28 12 56 0`} />
      ))}
    </g>
    {[0, 1].map((i) => (
      <g key={i} {...O} transform={`translate(${((i * 900 + 260 + t * 22) % 2200) - 160} ${690 + i * 46 + Math.sin(t * 2 + i) * 4})`}>
        <path d="M120 10V-170" strokeWidth={10} />
        <path d="M44 -160H196L210 -30H30Z" fill={i ? "#C98A45" : "#F4EBD6"} />
        <path d="M-40 -14Q110 40 290 -26Q250 58 110 56Q0 56 -40 -14Z" fill="#8B5A32" />
      </g>
    ))}
    <path {...O} d="M-10 820H1930V1090H-10Z" fill="#CDB58A" />
    <path d="M-10 862H1930M-10 912H1930" stroke="#A88F62" strokeWidth={5} />
  </>
);

/** Fields without rain. */
export const DryField: React.FC<{ t: number }> = ({ t }) => (
  <>
    <rect width={1920} height={1080} fill="#E6CFA0" />
    <circle cx={1420} cy={230} r={104 + Math.sin(t * 1.5) * 4} fill="#F4E3B0" />
    <path {...O} d="M-10 600Q480 540 960 590T1930 560V1090H-10Z" fill="#C9A869" />
    <g {...O} transform="translate(250 520)">
      <rect x={0} y={60} width={210} height={110} fill="#C79A66" />
      <path d="M-40 70Q105 -70 250 70Z" fill="#B08A4E" />
      <path d="M80 170V100H130V170Z" fill="#5A4632" />
    </g>
    <Palm x={1600} y={650} t={t} dry />
    <path {...O} d="M-10 760Q700 720 1930 750V1090H-10Z" fill="#B58F57" />
    <path d="M120 820l90 40l-30 70l110 50M560 800l-40 70l90 60l-20 90M980 810l70 60l-50 60l90 80M1400 800l-60 80l80 50l-30 90M1760 810l-50 60l70 70" fill="none" stroke="#7C5C34" strokeWidth={6} strokeLinecap="round" />
    <g {...O} strokeWidth={4} stroke="#8B6B38">
      {Array.from({ length: 12 }, (_, i) => (
        <path key={i} d={`M${90 + i * 160} ${780 + (i % 3) * 14}q-6 -40 -26 -50M${90 + i * 160} ${780 + (i % 3) * 14}q4 -44 22 -58`} fill="none" />
      ))}
    </g>
  </>
);

/** The yard of an Indian fort. */
export const Fort: React.FC<{ t: number; burning?: boolean }> = ({ t, burning }) => (
  <>
    <rect width={1920} height={1080} fill={burning ? "#B9583A" : "#CBE2EE"} />
    <Cloud x={420 + t * 6} y={70} fill={burning ? "#54404A" : undefined} />
    <Cloud x={1500 + t * 4} y={110} s={0.8} fill={burning ? "#54404A" : undefined} />
    {burning ? [40, 640, 1180, 1790].map((x, i) => <Flame key={x} x={x} y={400} s={1.5 + (i % 2) * 0.4} t={t + i} />) : null}
    <g {...O}>
      <path d={`M-10 780V380${Array.from({ length: 24 }, () => "h44q0 -44 18 -44q18 0 18 44").join("")}V780Z`} fill="#D08A5E" />
      <path d="M-10 450H1930" stroke="#A8633F" strokeWidth={8} />
      {[250, 1400].map((x) => (
        <g key={x}>
          <path d={`M${x} 780L${x + 24} 300H${x + 256}L${x + 280} 780Z`} fill="#C07A50" />
          <path d={`M${x + 6} 300H${x + 274}V260H${x + 6}Z`} fill="#E0A878" />
          <path d={`M${x + 50} 260Q${x + 40} 170 ${x + 140} 130Q${x + 240} 170 ${x + 230} 260Z`} fill="#F1E2C4" />
          <path d={`M${x + 140} 130V60`} strokeWidth={8} />
        </g>
      ))}
      <path transform="translate(800 560)" d={cusped(320, 220)} fill="#6E4627" />
      <path d="M960 410V780" strokeWidth={6} />
    </g>
    {burning ? [160, 720, 1240, 1780].map((x, i) => <Flame key={x} x={x} y={790} s={0.9} t={t + i * 2} />) : null}
    <path {...O} d="M-10 780H1930V1090H-10Z" fill={burning ? "#A87C58" : "#D9BF8C"} />
    <path d="M200 880q60 -18 120 0M900 1030q80 -20 160 0M1480 880q60 -18 120 0" stroke="#B0945E" strokeWidth={8} fill="none" strokeLinecap="round" />
  </>
);

/** The company's boardroom in London. */
export const Office: React.FC = () => (
  <Interior wall="#5C7A78" floor="#8B5A32">
    <path d="M0 640H1920" stroke="#3E5654" strokeWidth={10} />
    <rect y={640} width={1920} height={210} fill="#4A6462" />
    {[230, 1400].map((x) => (
      <g key={x} {...O}>
        <rect x={x} y={130} width={290} height={430} fill="#C9D3D6" strokeWidth={16} />
        <path d={`M${x + 8} 470h50v-60h44v40h60v-90l30 -40l30 40v90h52v20h10v82H${x + 8}Z`} fill="#8C979C" strokeWidth={4} />
        <path d={`M${x + 145} 130V560M${x} 345H${x + 290}`} strokeWidth={8} />
      </g>
    ))}
    <g {...O}>
      <rect x={690} y={120} width={540} height={340} fill="#E9DCC0" stroke="#8B5A32" strokeWidth={20} />
      <rect x={690} y={120} width={540} height={340} fill="none" />
      <path d="M860 200Q900 170 1010 190Q1070 200 1060 240Q1030 270 1010 330Q990 400 970 400Q940 330 920 290Q880 270 860 200Z" fill="#C9A869" />
      <path d="M740 400Q800 340 900 360" fill="none" stroke="#C23A2B" strokeDasharray="16 14" />
      <path d="M1130 380L1150 420L1130 410L1110 420Z" fill="#C23A2B" strokeWidth={3} />
    </g>
  </Interior>
);
