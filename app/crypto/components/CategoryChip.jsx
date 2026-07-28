import styles from "./CategoryChip.module.css";
import televisionIcon from "../assets/icons/Television.svg";
import { assetUrl } from "../lib/assetUrl.js";

/* Category chip. Icon comes from the Figma Icon Library (Television, node
   4191:38078). Add more icons here as new categories appear. */
const ICONS = { Television: assetUrl(televisionIcon) };

export default function CategoryChip({ label }) {
  const icon = ICONS[label];
  return (
    <span className={styles.chip}>
      {icon && <img className={styles.icon} src={icon} alt="" />}
      {label}
    </span>
  );
}
