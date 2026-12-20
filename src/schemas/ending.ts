import type { Entry } from "./game.js";
export type Ending = {
  id: string;
  start: number;
  until: number;
  roster: { name: string; dino: string }[];
};
export const gathering = 6000;
export const appreciation = 4000;
export function pages(wishes: Entry[]) {
  let at = gathering;
  return wishes.flatMap((wish) => {
    const chunks =
      wish.data.wish.match(/[\s\S]{1,145}(?:\s|$)|[\s\S]{1,145}/gu) ?? [];
    return chunks.map((text) => {
      const from = at;
      at += Math.max(4600, 1200 + text.length * 66);
      return { from, to: at, text, author: wish.author, id: wish.id };
    });
  });
}
export function duration(wishes: Entry[]) {
  return (pages(wishes).at(-1)?.to ?? gathering + 3200) + appreciation;
}
