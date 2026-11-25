/**
 * Minimal local copy of the host contract used by this plugin.
 * Source of truth: QwenPaw `qwenpaw/plugins/frontend/host.d.ts` (SDK 1.1+).
 */
import type * as ReactNS from "react";

export interface Disposable {
  dispose(): void;
}

export interface ComposerSnapshot {
  readonly agentId: string;
  readonly sessionId: string | null;
  readonly chatId: string | null;
  readonly text: string;
  readonly revision: number;
}

export interface QwenPawHostNamespace {
  React: typeof ReactNS;
  antd: any;
  antdIcons: any;
  apiBaseUrl: string;
  getApiUrl(path: string): string;
  getApiToken(): string | null;
  useTheme(): "light" | "dark";
  useLocale(): string;
  useSelectedAgent(): { id: string };
  useCurrentSession(): { id: string } | null;
  getSelectedAgentId(): string;
  getCurrentSessionId(): string | null;
  openExternalLink(url: string): void;
  fetch(path: string, init?: RequestInit): Promise<Response>;
}

export interface QwenPawChatNamespace {
  sender: {
    addPrefix(
      pluginId: string,
      node: ReactNS.ReactNode,
      opts?: { id?: string; order?: number },
    ): Disposable;
  };
  /** Available since QwenPaw 2.3.1 / SDK 1.2.0. */
  composer?: {
    read(): ComposerSnapshot | null;
    replace(snapshot: ComposerSnapshot, text: string): boolean;
  };
}

declare global {
  interface Window {
    QwenPaw?: {
      host: QwenPawHostNamespace;
      chat: QwenPawChatNamespace;
    };
  }
}

export {};
