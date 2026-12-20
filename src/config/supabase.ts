// This application has a single approved hosted project.
export const projectUrl = "https://zuzwmzqtsneakxbesipr.supabase.co";

export function validPublicConfig(url?: string, key?: string) {
  return (
    url?.replace(/\/+$/, "") === projectUrl &&
    /^sb_publishable_[\w-]{20,}$/.test(key ?? "")
  );
}
