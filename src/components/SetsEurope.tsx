import { ink } from "../brand";
import { Cloud, Interior, O } from "./Sets";

/** The Hall of Mirrors at Versailles. */
export const Hall: React.FC<{ t: number }> = ({ t }) => (
  <Interior wall="#EADFC4" floor="#B98A52">
    <path {...O} d="M-10 -10H1930V120Q960 190 -10 120Z" fill="#7C9CB4" />
    <path d="M-10 92Q960 162 1930 92" fill="none" stroke="#E9B82E" strokeWidth={16} />
    {[60, 440, 820, 1200, 1580].map((x) => (
      <g key={x} {...O}>
        <path d={`M${x} 800V330A140 140 0 0 1 ${x + 280} 330V800Z`} fill="#BCD7E4" strokeWidth={14} stroke="#A97E22" />
        <path d={`M${x + 93} 214V800M${x + 187} 214V800M${x} 400H${x + 280}M${x} 600H${x + 280}`} stroke="#8FB3C5" strokeWidth={5} />
        <path d={`M${x + 34} 620L${x + 110} 420M${x + 80} 640L${x + 150} 450`} stroke="#FFFFFF" strokeWidth={9} opacity={0.6} />
      </g>
    ))}
    {[390, 770, 1150, 1530].map((x) => (
      <g key={x} {...O}>
        <rect x={x - 22} y={200} width={44} height={650} fill="#C98F86" />
        <rect x={x - 32} y={186} width={64} height={34} fill="#E9B82E" />
        <rect x={x - 32} y={820} width={64} height={32} fill="#E9B82E" />
      </g>
    ))}
    {[390, 960, 1530].map((x) => (
      <g key={x} transform={`rotate(${Math.sin(t * 1.2 + x) * 1.5} ${x} 100)`}>
        <path d={`M${x} 100V220`} stroke={ink} strokeWidth={7} />
        <path {...O} d={`M${x - 100} 230Q${x} 330 ${x + 100} 230Q${x} 270 ${x - 100} 230Z`} fill="#E9B82E" />
        {[-96, -50, 0, 50, 96].map((d) => (
          <g key={d}>
            <rect {...O} strokeWidth={3} x={x + d - 6} y={196 + (d ? 0 : 20)} width={12} height={36} fill="#F8F3E6" />
            <circle cx={x + d} cy={188 + (d ? 0 : 20)} r={11 + Math.sin(t * 9 + d) * 2} fill="#FFD36B" />
          </g>
        ))}
      </g>
    ))}
  </Interior>
);

/** St. Paul's Church in Frankfurt, 1848. */
/** The black, red and gold flag of 1848; the House of Commons has green benches and no flag. */
export const Parliament: React.FC<{ commons?: boolean }> = ({ commons }) => (
  <Interior wall={commons ? "#C7A77C" : "#E5DCC6"} floor="#8B5A32">
    {[80, 330, 1390, 1640].map((x) => (
      <path key={x} {...O} d={`M${x} 430V190A100 100 0 0 1 ${x + 200} 190V430Z`} fill="#BFD9EA" strokeWidth={10} />
    ))}
    <path {...O} d="M-10 470H1930V540H-10Z" fill="#C9B48C" />
    {Array.from({ length: 17 }, (_, i) => (
      <g key={i} {...O} strokeWidth={4}>
        <circle cx={40 + i * 116} cy={448} r={24} fill={["#F0C5A0", "#D9A77F", "#F3CDAE"][i % 3]} />
        <path d={`M${14 + i * 116} 474q26 -14 52 0`} fill="none" />
      </g>
    ))}
    {(commons ? [] : ["#2B2320", "#B3302A", "#E9B82E"]).map((c, i) => (
      <rect key={c} {...O} x={650} y={40 + i * 60} width={620} height={60} fill={c} />
    ))}
    <g {...O}>
      <rect x={700} y={560} width={520} height={290} fill="#7A4E2C" />
      <rect x={670} y={536} width={580} height={36} fill="#9A683F" />
      <path d="M800 600V820M960 600V820M1120 600V820" strokeWidth={4} />
    </g>
    {[0, 1].map((r) => (
      <g key={r} {...O}>
        <rect x={-10} y={700 + r * 70} width={600 - r * 60} height={80} fill={commons ? (r ? "#4F8058" : "#3C6A47") : r ? "#A9744A" : "#8B5A32"} />
        <rect x={1330 + r * 60} y={700 + r * 70} width={620} height={80} fill={commons ? (r ? "#4F8058" : "#3C6A47") : r ? "#A9744A" : "#8B5A32"} />
      </g>
    ))}
  </Interior>
);

/** An early railway: the train rolls past behind the people. */
export const Railway: React.FC<{ t: number }> = ({ t }) => {
  const x = 1500 - t * 150;
  return (
    <>
      <rect width={1920} height={1080} fill="#CFE3EC" />
      <Cloud x={200 + t * 5} y={80} />
      <Cloud x={1300 + t * 4} y={120} s={0.9} />
      <path {...O} d="M-10 560Q360 430 760 530T1500 480T1930 520V800H-10Z" fill="#A7BE86" />
      <path {...O} d="M-10 720H1930V1090H-10Z" fill="#8FA86A" />
      <path {...O} d="M-10 744H1930V796H-10Z" fill="#A89B86" />
      {Array.from({ length: 26 }, (_, i) => (
        <rect key={i} x={i * 78 - 20} y={752} width={34} height={40} fill="#6E4627" />
      ))}
      <path d="M-10 750H1930M-10 780H1930" stroke="#4A4F57" strokeWidth={8} />
      <g transform={`translate(${x} 480)`}>
        {[0, 1, 2, 3, 4, 5].map((i) => {
          const p = (t * 0.7 + i / 6) % 1;
          return <circle key={i} cx={92 + p * 340} cy={-40 - p * 190} r={22 + p * 60} fill="#F4F1EA" stroke="#8A8378" strokeWidth={4} opacity={1 - p} />;
        })}
        <g {...O}>
          <rect x={30} y={90} width={300} height={120} rx={50} fill="#2F6B45" />
          <path d="M66 94V-20H120V94Z" fill="#33302E" />
          <path d="M54 -20H132L120 -50H66Z" fill="#33302E" />
          <rect x={300} y={20} width={150} height={190} fill="#B3302A" />
          <rect x={330} y={50} width={84} height={64} fill="#BFD9EA" />
          <rect x={10} y={206} width={450} height={26} fill="#33302E" />
        </g>
        {[0, 1, 2, 3].map((c) => (
          <g key={c} {...O} transform={`translate(${500 + c * 400} 40)`}>
            <rect width={360} height={170} fill={["#E9B82E", "#2F5FAE", "#B5472F", "#E9B82E"][c]} />
            {[24, 140, 256].map((w) => (
              <rect key={w} x={w} y={30} width={80} height={70} fill="#F4EBD6" strokeWidth={4} />
            ))}
            <path d="M-50 180H410" strokeWidth={12} />
          </g>
        ))}
        {[90, 200, 380, 590, 770, 990, 1170, 1390, 1570, 1790, 1970].map((w) => (
          <g key={w} transform={`translate(${w} 236) rotate(${-t * 200})`}>
            <circle r={42} fill="#E9DCC0" stroke={ink} strokeWidth={9} />
            <path d="M-36 0H36M0 -36V36" stroke={ink} strokeWidth={7} />
          </g>
        ))}
      </g>
    </>
  );
};

/** Unter den Linden in Berlin with the Brandenburg Gate, or London with St Paul's. */
export const Street: React.FC<{ london?: boolean }> = ({ london }) => (
  <>
    <rect width={1920} height={1080} fill="#D6E2E6" />
    <Cloud x={300} y={60} />
    <Cloud x={1460} y={90} s={0.85} />
    {[-60, 200, 1460, 1720].map((x, i) => (
      <g key={x} {...O}>
        <rect x={x} y={300 - (i % 2) * 50} width={262} height={560 + (i % 2) * 50} fill={["#E4C48F", "#EADCC2", "#D9B7A0", "#E9DCC0"][i]} />
        <path d={`M${x - 10} ${300 - (i % 2) * 50}L${x + 40} ${230 - (i % 2) * 50}H${x + 222}L${x + 272} ${300 - (i % 2) * 50}Z`} fill="#6B6F78" />
        {[0, 1, 2].flatMap((r) => [0, 1, 2].map((c) => <rect key={`${r}${c}`} x={x + 30 + c * 76} y={350 + r * 130 - (i % 2) * 40} width={46} height={78} fill="#5C7A92" strokeWidth={4} />))}
      </g>
    ))}
    {london ? (
    <g {...O} fill="#E6E1D4">
      <path d="M690 830V470H1230V830Z" />
      <path d="M760 470V400H1160V470Z" />
      <path d="M790 400V300H1130V400Z" />
      <path d="M810 300Q820 110 960 100Q1100 110 1110 300Z" fill="#8E9BA3" />
      <path d="M890 292Q890 160 946 106M1030 292Q1030 160 974 106" fill="none" strokeWidth={4} />
      <path d="M930 104V56H990V104Z" />
      <path d="M960 56V6M942 26H978" strokeWidth={8} />
      {[640, 1170].map((x) => (
        <g key={x}>
          <rect x={x} y={380} width={110} height={450} />
          <path d={`M${x - 8} 380L${x + 55} 270L${x + 118} 380Z`} fill="#8E9BA3" />
          <circle cx={x + 55} cy={440} r={30} fill="#FFFFFF" strokeWidth={5} />
        </g>
      ))}
      {[800, 850, 900, 950, 1000, 1050, 1100].map((x) => <path key={x} d={`M${x} 310V392`} strokeWidth={6} />)}
      <path d="M740 560L960 480L1180 560Z" />
      {[770, 850, 930, 1010, 1090].map((x) => <rect key={x} x={x} y={560} width={34} height={240} />)}
    </g>
    ) : (
    <g {...O} transform="translate(0 90)">
      {[600, 730, 860, 1010, 1140, 1270].map((x) => (
        <g key={x}>
          <rect x={x} y={380} width={56} height={330} fill="#E6D9BC" />
          <path d={`M${x + 18} 390V700M${x + 38} 390V700`} stroke="#B9A67E" strokeWidth={4} />
        </g>
      ))}
      <rect x={570} y={290} width={790} height={96} fill="#E6D9BC" />
      <rect x={690} y={230} width={550} height={64} fill="#D8C9A6" />
      <path d="M880 230V196H1050V230Z" fill="#7C8F7A" />
      <path d="M884 196q8 -50 34 -52l16 10l-10 14v28ZM936 196q8 -50 34 -52l16 10l-10 14v28ZM1000 196V130H1036V196Z" fill="#6F8A74" />
      <path d="M1018 130V84M1002 96H1034" strokeWidth={8} />
    </g>
    )}
    <path {...O} d="M-10 800H1930V1090H-10Z" fill="#B7AB97" />
    {Array.from({ length: 22 }, (_, i) => (
      <path key={i} d={`M${(i * 193) % 1900} ${840 + ((i * 59) % 210)}q26 -12 52 0`} fill="none" stroke="#8F846F" strokeWidth={6} strokeLinecap="round" />
    ))}
    {[440, 1430].map((x) => (
      <g key={x} {...O}>
        <path d={`M${x} 830V600`} strokeWidth={26} />
        <path d={`M${x - 100} 600Q${x - 120} 480 ${x} 450Q${x + 120} 480 ${x + 100} 600Q${x} 660 ${x - 100} 600Z`} fill="#6F9A58" />
      </g>
    ))}
  </>
);

/** German countryside: hills, a river and a castle. */
export const Countryside: React.FC<{ t: number }> = ({ t }) => (
  <>
    <rect width={1920} height={1080} fill="#CBE2EE" />
    <Cloud x={160 + t * 6} y={70} />
    <Cloud x={1380 + t * 4} y={120} s={0.85} />
    <path {...O} d="M-10 540Q260 380 560 500T1100 450T1600 400T1930 500V800H-10Z" fill="#8FB080" />
    <g {...O} transform="translate(1400 240)">
      <rect x={0} y={70} width={60} height={150} fill="#D9CDB4" />
      <rect x={60} y={110} width={150} height={110} fill="#E9DCC0" />
      <rect x={210} y={30} width={66} height={190} fill="#D9CDB4" />
      <path d="M-10 70L30 10L70 70ZM200 30L243 -40L286 30ZM52 110L135 70L218 110Z" fill="#6B6F78" />
      <path d="M86 150h18v26h-18ZM126 150h18v26h-18ZM166 150h18v26h-18ZM234 70h16v28h-16Z" fill="#4F6E8E" strokeWidth={4} />
    </g>
    <path {...O} d="M-10 640Q420 560 900 630T1930 590V1090H-10Z" fill="#A9C27C" />
    <path {...O} d="M1010 620Q1200 660 1010 700T900 780H1300Q1180 730 1290 690T1120 616Z" fill="#6FA6CB" />
    {[110, 210, 320, 1560, 1690, 1810].map((x, i) => (
      <path key={x} {...O} d={`M${x} ${700 - (i % 2) * 26}l48 -150l48 150Z`} fill="#4F7A52" />
    ))}
    {[520, 640, 750].map((x, i) => (
      <g key={x} {...O} transform={`translate(${x} ${610 + (i % 2) * 24})`}>
        <rect width={84} height={64} fill="#F1E7D0" />
        <path d="M0 0V64M42 0V64M84 0V64M0 30H84" strokeWidth={4} stroke="#6E4627" />
        <path d="M-10 0L42 -44L94 0Z" fill="#B4532F" />
      </g>
    ))}
    <path {...O} d="M-10 790Q600 750 1200 782T1930 770V1090H-10Z" fill="#C2AE7C" />
  </>
);

/** A battlefield in the rain. */
export const Rain: React.FC<{ t: number }> = ({ t }) => (
  <>
    <rect width={1920} height={1080} fill="#8996A0" />
    {[0, 1, 2, 3].map((i) => (
      <Cloud key={i} x={i * 520 - 100 + t * 16} y={20 + (i % 2) * 70} s={1.6} fill="#66737E" />
    ))}
    <path {...O} d="M-10 560Q420 440 900 540T1930 480V1090H-10Z" fill="#6E7F5C" />
    {Array.from({ length: 13 }, (_, i) => (
      <path key={i} {...O} strokeWidth={4} d={`M${60 + i * 58} ${548 - Math.sin(i / 3.4) * 34}l26 -90l26 90Z`} fill="#4B6147" />
    ))}
    {[1240, 1480, 1720].map((x, i) => {
      const p = (t * 0.6 + i * 0.37) % 1;
      return <circle key={x} cx={x - p * 40} cy={500 - p * 130} r={30 + p * 90} fill="#E9E4DA" opacity={0.75 * (1 - p)} />;
    })}
    <path {...O} d="M-10 780Q600 740 1200 776T1930 760V1090H-10Z" fill="#6B5B45" />
    <path d="M200 900q60 -18 120 0M900 1010q80 -20 160 0M1480 890q60 -18 120 0" stroke="#A9B4BC" strokeWidth={10} fill="none" strokeLinecap="round" />
    <g stroke="#D7E3EA" strokeWidth={4} strokeLinecap="round" opacity={0.7}>
      {Array.from({ length: 90 }, (_, i) => {
        const x = ((((i * 211 - t * 260) % 2000) + 2000) % 2000) - 20;
        const y = ((i * 149 + t * 1100) % 1180) - 60;
        return <path key={i} d={`M${x} ${y}l-12 46`} />;
      })}
    </g>
  </>
);
