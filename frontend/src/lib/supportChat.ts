import { Crisp } from "crisp-sdk-web";

// Crisp ignores a ready-made message until its text box is on the page, which on a first visit
// is about a second after the chat opens (longer if Crisp itself is still downloading).
const BOX_CHECK_MS = 150;
const BOX_WAIT_MS = 60_000;

let boxTimer: number | undefined;

/** Opens the Crisp live chat (loaded site-wide by CrispChat), optionally with a message ready to send. */
export function openSupportChat(message?: string): void {
  window.clearInterval(boxTimer);
  Crisp.chat.open();
  if (!message) return;

  const giveUpAt = Date.now() + BOX_WAIT_MS;
  const fill = () => {
    if (document.querySelector(".crisp-client textarea")) Crisp.message.setMessageText(message);
    else if (Date.now() < giveUpAt) return;
    window.clearInterval(boxTimer);
  };
  boxTimer = window.setInterval(fill, BOX_CHECK_MS);
  fill();
}

/** Whether the chat has loaded. It can be missing if an ad blocker stops Crisp. */
export function isSupportChatReady(): boolean {
  return typeof document !== "undefined" && !!document.querySelector(".crisp-client");
}
