import { Crisp } from "crisp-sdk-web";

/** Opens the Crisp live chat (loaded site-wide by CrispChat), optionally with a message ready to send. */
export function openSupportChat(message?: string): void {
  if (message) Crisp.message.setMessageText(message);
  Crisp.chat.open();
}

/** Whether the chat has loaded. It can be missing if an ad blocker stops Crisp. */
export function isSupportChatReady(): boolean {
  return typeof document !== "undefined" && !!document.querySelector(".crisp-client");
}
