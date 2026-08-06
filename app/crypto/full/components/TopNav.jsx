import { useState } from "react";
import styles from "./TopNav.module.css";
import logo from "../assets/icons/longshot-logo.svg";
import iconPlus from "../assets/icons/Plus.svg";
import iconList from "../assets/icons/List.svg";
import iconX from "../assets/icons/X.svg";
import assetUrl from "../utils/assetUrl.js";

const LINKS = ["Home", "Contests", "Markets", "Portfolio", "Vault", "Leaderboard", "Refer & Earn"];

/**
 * Top navigation. Desktop: logo + links + balance + Add funds + avatar.
 * Mobile (≤768): compact bar — logo + live countdown + balance + hamburger that
 * opens a links drawer (reuses the design-system nav drawer pattern).
 */
export default function TopNav({ balance = 250, active = "Markets", countdown }) {
  const [drawer, setDrawer] = useState(false);

  return (
    <nav className={styles.nav}>
      <div className={styles.left}>
        <img className={styles.logo} src={assetUrl(logo)} alt="Longshot" />
        <div className={styles.links}>
          {LINKS.map((l) => (
            <a
              key={l}
              role="link"
              tabIndex={0}
              className={`${styles.link} ${l === active ? styles.linkActive : ""}`}
            >
              {l}
            </a>
          ))}
        </div>
      </div>

      <div className={styles.right}>
        {countdown && (
          <span className={styles.countdown}>
            <span className={styles.liveDot} aria-hidden="true" />
            {countdown}
          </span>
        )}
        <p className={styles.balance}>
          ${balance.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
        </p>
        <button type="button" className={styles.addFunds}>
          <img className={styles.addFundsIcon} src={assetUrl(iconPlus)} alt="" />
          Add funds
        </button>
        <div className={styles.avatar}>
          <span className={styles.avatarInitial}>A</span>
          <span className={styles.notificationDot} aria-hidden="true" />
        </div>
        <button
          type="button"
          className={styles.hamburger}
          aria-label="Menu"
          aria-expanded={drawer}
          onClick={() => setDrawer((d) => !d)}
        >
          <img src={assetUrl(drawer ? iconX : iconList)} alt="" />
        </button>
      </div>

      <div className={`${styles.drawer} ${drawer ? styles.drawerOpen : ""}`}>
        {LINKS.map((l) => (
          <a
            key={l}
            role="link"
            tabIndex={drawer ? 0 : -1}
            className={`${styles.drawerLink} ${l === active ? styles.drawerLinkActive : ""}`}
            onClick={() => setDrawer(false)}
          >
            {l}
          </a>
        ))}
      </div>
    </nav>
  );
}
