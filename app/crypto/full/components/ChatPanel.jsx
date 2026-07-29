import { useRef, useState } from "react";
import styles from "./ChatPanel.module.css";
import SegmentedControl from "./SegmentedControl.jsx";
import { CHAT_SEED, ACTIVITY_SEED, QUICK_EMOJI } from "../data/chat.js";
import { ASSETS } from "../data/assets.js";
import iconGif from "../assets/icons/Gif.svg";
import iconSmiley from "../assets/icons/Smiley.svg";
import iconPlus from "../assets/icons/Plus.svg";

const TABS = [
  { value: "chat", label: "Chat" },
  { value: "activity", label: "Activity" },
];

let nextId = 100;

function Avatar({ initial, size = 36 }) {
  return (
    <span
      className={styles.avatar}
      style={{ width: size, height: size, fontSize: size >= 36 ? 18 : 13 }}
    >
      {initial}
    </span>
  );
}

/* Drop the trailing am/pm from a window label for the compact activity rows. */
const fmtWin = (label) => label.replace(/\s*(am|pm)\s*$/i, "");

/* Market-colored pick chips for one window's selections. */
function PickChips({ picks }) {
  return ASSETS.filter((a) => picks[a.id]).map((a) => (
    <span
      key={a.id}
      className={`${styles.entryChip} ${picks[a.id] === "up" ? styles.entryUp : styles.entryDown}`}
    >
      {a.symbol} {picks[a.id] === "up" ? "▲" : "▼"}
    </span>
  ));
}

/* Phosphor PaperPlaneRight (fill) — the composer send action, pointing right. */
function SendIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 256 256" fill="currentColor" aria-hidden="true">
      <path d="M231.87 114 47.87 22a16 16 0 0 0-22.9 18.55L48.5 128 24.97 215.45A16 16 0 0 0 40 236a16.1 16.1 0 0 0 7.9-2.06l.12-.07L231.87 142a16 16 0 0 0 0-28ZM40 220h0L61.85 136H136a8 8 0 0 0 0-16H61.85L40 36l.15.09L215.89 128Z" />
    </svg>
  );
}

/* Phosphor DotsThree — "more options" affordance on each message. */
function MoreIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 256 256" fill="currentColor" aria-hidden="true">
      <circle cx="128" cy="128" r="14" />
      <circle cx="64" cy="128" r="14" />
      <circle cx="192" cy="128" r="14" />
    </svg>
  );
}

export default function ChatPanel({ view = null, bare = false, topSlot = null, myEntryChip = null }) {
  const [internalTab, setInternalTab] = useState("chat");
  const tab = view || internalTab;
  const [messages, setMessages] = useState(CHAT_SEED);
  const [draft, setDraft] = useState("");
  const [emojiOpen, setEmojiOpen] = useState(false);
  const listRef = useRef(null);

  const send = () => {
    const text = draft.trim();
    if (!text) return;
    setMessages((m) => [
      ...m,
      {
        id: `u${nextId++}`,
        user: "gambloor",
        initial: "A",
        // reflect the sender's most-recent open entry's first window (or nothing)
        entry: myEntryChip?.entry,
        window: myEntryChip?.window,
        text,
        reactions: [],
      },
    ]);
    setDraft("");
    requestAnimationFrame(() => {
      if (listRef.current) listRef.current.scrollTop = listRef.current.scrollHeight;
    });
  };

  const toggleReaction = (mid, emoji) => {
    setMessages((msgs) =>
      msgs.map((m) => {
        if (m.id !== mid) return m;
        const existing = m.reactions.find((r) => r.emoji === emoji);
        let reactions;
        if (existing) {
          const count = existing.count + (existing.mine ? -1 : 1);
          reactions = m.reactions
            .map((r) => (r.emoji === emoji ? { ...r, count, mine: !r.mine } : r))
            .filter((r) => r.count > 0);
        } else {
          reactions = [...m.reactions, { emoji, count: 1, mine: true }];
        }
        return { ...m, reactions };
      })
    );
  };

  const addEmojiToDraft = (e) => {
    setDraft((d) => d + e);
    setEmojiOpen(false);
  };

  return (
    <section className={`${styles.card} ${bare ? styles.cardBare : ""}`}>
      {!view && (
        <div className={styles.tabsRow}>
          <SegmentedControl options={TABS} value={internalTab} onChange={setInternalTab} fullWidth />
        </div>
      )}

      {tab === "chat" ? (
        <>
          <div className={styles.list} ref={listRef}>
            {messages.map((m) => (
              <div key={m.id} className={styles.message}>
                <div className={styles.msgHead}>
                  <div className={styles.userInfo}>
                    <Avatar initial={m.initial} />
                    <span className={styles.userName}>{m.user}</span>
                  </div>
                  {m.entry && (
                    <span className={styles.entry}>
                      {ASSETS.filter((a) => m.entry[a.id]).map((a) => (
                        <span
                          key={a.id}
                          className={`${styles.entryChip} ${
                            m.entry[a.id] === "up" ? styles.entryUp : styles.entryDown
                          }`}
                        >
                          {a.symbol} {m.entry[a.id] === "up" ? "▲" : "▼"}
                        </span>
                      ))}
                      {m.window && <span className={styles.entryWindow}>{m.window}</span>}
                    </span>
                  )}
                  <button type="button" className={styles.more} aria-label="More options">
                    <MoreIcon />
                  </button>
                </div>

                <p className={styles.msgText}>{m.text}</p>

                <div className={styles.reactions}>
                  {m.reactions.map((r) => (
                    <button
                      key={r.emoji}
                      type="button"
                      className={`${styles.reactionChip} ${r.mine ? styles.reactionMine : ""}`}
                      onClick={() => toggleReaction(m.id, r.emoji)}
                    >
                      <span>{r.emoji}</span>
                      <span className={styles.reactionCount}>{r.count}</span>
                    </button>
                  ))}
                  <button
                    type="button"
                    className={styles.reactionAdd}
                    aria-label="Add reaction"
                    onClick={() => toggleReaction(m.id, "🔥")}
                  >
                    <img src={iconPlus} alt="" />
                  </button>
                  <span className={styles.reply}>Reply</span>
                </div>

                {m.reply && (
                  <div className={styles.quote}>
                    <span className={styles.quoteRule} />
                    <div className={styles.quoteBody}>
                      <Avatar initial={m.reply.initial} size={24} />
                      <span className={styles.quoteUser}>{m.reply.user}</span>
                      <span className={styles.quoteText}>{m.reply.text}</span>
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>

          <div className={styles.composer}>
            {emojiOpen && (
              <div className={styles.emojiPicker}>
                {QUICK_EMOJI.map((e) => (
                  <button key={e} type="button" onClick={() => addEmojiToDraft(e)}>
                    {e}
                  </button>
                ))}
              </div>
            )}
            <input
              className={styles.composerInput}
              value={draft}
              placeholder="Say something..."
              onChange={(e) => setDraft(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && send()}
            />
            <div className={styles.composerActions}>
              <button type="button" className={styles.composerIcon} aria-label="Add GIF">
                <img src={iconGif} alt="" />
              </button>
              <button
                type="button"
                className={styles.composerIcon}
                aria-label="Add emoji"
                onClick={() => setEmojiOpen((o) => !o)}
              >
                <img src={iconSmiley} alt="" />
              </button>
              <button
                type="button"
                className={styles.sendBtn}
                aria-label="Send"
                onClick={send}
              >
                <SendIcon />
              </button>
            </div>
          </div>
        </>
      ) : (
        <div className={`${styles.list} ${styles.activityList}`}>
          {topSlot}
          {ACTIVITY_SEED.map((a) => {
            const windows = a.parlay?.windows || [];
            const single = windows.length <= 1;
            return (
              <div key={a.id} className={styles.activityEntry}>
                <div className={styles.activityHeader}>
                  <Avatar initial={a.user[0].toUpperCase()} size={24} />
                  <span className={styles.activityText}>
                    <span className={styles.activityUser}>{a.user}</span>{" "}
                    {a.won ? (
                      <>
                        won <span className={styles.activityWon}>{a.won}</span> on a{" "}
                        {windows.length}-window {a.mult} entry
                      </>
                    ) : (
                      a.text
                    )}
                    {single && windows[0] && (
                      <span className={styles.activityInline}>
                        <PickChips picks={windows[0].picks} />
                        <span className={styles.activityRange}>{fmtWin(windows[0].label)}</span>
                      </span>
                    )}
                  </span>
                  <span className={styles.activityTime}>{a.time}</span>
                </div>
                {!single &&
                  windows.map((w, i) => (
                    <div key={i} className={styles.activityWindow}>
                      <PickChips picks={w.picks} />
                      <span className={styles.activityRange}>{fmtWin(w.label)}</span>
                    </div>
                  ))}
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}
