import { ink } from "../brand";
import { HandText } from "./HandText";

/** Words floating above whoever is speaking, with two little tick marks. x/y = top of the head. */
export const Speech: React.FC<{ text: string; x: number; y: number; from: number; maxWidth?: number }> = ({ text, x, y, from, maxWidth = 820 }) => {
  const left = Math.min(Math.max(x - maxWidth / 2, 50), 1870 - maxWidth);
  return (
    <div style={{ position: "absolute", left, width: maxWidth, bottom: 1080 - y + 14 }}>
      <HandText text={text} size={text.length > 34 ? 68 : 84} from={from} outline={ink} style={{ textAlign: "center", textWrap: "balance" }} />
      <svg width={40} height={30} style={{ display: "block", marginLeft: x - left - 20, marginTop: 10 }}>
        <path d="M14 4L10 26M28 4L24 26" stroke="#FFFFFF" strokeWidth={9} strokeLinecap="round" />
        <path d="M14 4L10 26M28 4L24 26" stroke={ink} strokeWidth={4} strokeLinecap="round" />
      </svg>
    </div>
  );
};
