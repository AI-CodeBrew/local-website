// Crisp ignores a ready-made message until its text box is on the page, which on a first visit
// is about a second after the chat opens (longer if Crisp itself is still downloading).
const BOX_CHECK_MS = 150;
const BOX_WAIT_MS = 60_000;

let boxTimer: number | undefined;

type CrispQueue = { push: (command: unknown[]) => void };

/** The Crisp command queue created by the snippet in the root layout. */
function crispQueue(): CrispQueue {
  const current = window.$crisp as CrispQueue | undefined;
  if (current && typeof current.push === "function") return current;
  const queue: unknown[] = [];
  window.$crisp = queue;
  return queue;
}

/** Sends a command to Crisp. Commands wait in the queue until the chat script has loaded. */
export function crispPush(command: unknown[]): void {
  crispQueue().push(command);
}

/** Opens the Crisp live chat (loaded site-wide by the snippet in the root layout), optionally with a message ready to send. */
export function openSupportChat(message?: string): void {
  window.clearInterval(boxTimer);
  crispPush(["do", "chat:open"]);
  if (!message) return;

  const giveUpAt = Date.now() + BOX_WAIT_MS;
  const fill = () => {
    if (document.querySelector(".crisp-client textarea")) crispPush(["set", "message:text", [message]]);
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
