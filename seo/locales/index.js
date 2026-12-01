// Search-only locales. Each gets dist/<path>/index.html with a localized <head>.
// When adding one: also add its route (src/routes/index.jsx), the vercel.json
// rewrite pattern, and hreflang alternates in public/sitemap.xml.
import de from "./de.js";
import sv from "./sv.js";
import ja from "./ja.js";

export const locales = [de, sv, ja];
