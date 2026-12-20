/** The address of a file in public/assets, under whatever base the site is served from
 *  (/ locally and on a custom domain, /anniyan/ on GitHub Pages). HTML and CSS paths are
 *  rewritten by Vite; paths written in code go through this. */
export const asset = (name: string): string => `${import.meta.env.BASE_URL}assets/${name}`;
