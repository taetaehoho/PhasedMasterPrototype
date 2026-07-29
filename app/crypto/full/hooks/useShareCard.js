import { useCallback, useRef, useState } from "react";
import { money } from "../data/slipMath.js";

const REFERRAL = "LS-7K2P";

function tweetText(entry) {
  if (!entry) return "Crypto combos on @longshot. Some shots are worth taking →";
  return (
    `${entry.windows.length}-window crypto combo locked in on @longshot. ` +
    `${money(entry.stake)} to win ${money(entry.payout)}. Some shots are worth taking →`
  );
}

/**
 * Share-card image actions (download / copy image / post to X), shared by the
 * ShareModal and the submitted-entry confirmation. Attach the returned
 * `cardRef` to the (grey placeholder) card element to rasterize; the handlers
 * capture it via html-to-image and surface a `toast` for feedback.
 */
export default function useShareCard(entry) {
  const [toast, setToast] = useState("");
  const cardRef = useRef(null);

  const makeBlob = useCallback(async () => {
    const lib = window.htmlToImage;
    if (!lib || !cardRef.current) return null;
    try {
      return await lib.toBlob(cardRef.current, {
        width: 1200,
        height: 675,
        pixelRatio: 2,
        backgroundColor: "#151619",
      });
    } catch {
      return null;
    }
  }, []);

  const download = useCallback(async () => {
    const blob = await makeBlob();
    if (!blob) return setToast("Image export unavailable");
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "longshot-combo.png";
    a.click();
    URL.revokeObjectURL(url);
    setToast("Image downloaded");
  }, [makeBlob]);

  const copy = useCallback(async () => {
    const blob = await makeBlob();
    if (!blob) return setToast("Image export unavailable");
    try {
      await navigator.clipboard.write([new window.ClipboardItem({ "image/png": blob })]);
      setToast("Image copied");
    } catch {
      setToast("Couldn't copy image");
    }
  }, [makeBlob]);

  const postX = useCallback(async () => {
    const blob = await makeBlob();
    if (blob) {
      try {
        await navigator.clipboard.write([new window.ClipboardItem({ "image/png": blob })]);
      } catch {
        /* clipboard may be unavailable — the tweet still opens */
      }
    }
    setToast("Image copied. Paste it into your post");
    const text = encodeURIComponent(tweetText(entry));
    const url = encodeURIComponent(`https://longshot.bet/r/${REFERRAL}`);
    window.open(`https://x.com/intent/post?text=${text}&url=${url}`, "_blank", "noopener");
  }, [makeBlob, entry]);

  return { cardRef, toast, setToast, download, copy, postX };
}
