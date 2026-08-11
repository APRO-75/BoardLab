/** Per-tab anonymous identity — never persisted, lost on tab close. */
export type Identity = {
  id: string;
  nickname: string;
  avatarIndex: number;
  avatarDataUrl: string | null;
};
