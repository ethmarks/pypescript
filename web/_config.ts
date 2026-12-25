import lume from "@lumeland/lume";
import theme from "@lumeland/theme-simple-wiki";
import inline from "@lumeland/plugin-inline";
import gitInfo from "@lumeland/plugin-git-info";
import highlight from "./highlight.ts";

const site = lume({
  location: new URL("https://pypescript.ethmarks.com/"),
});

site.use(theme());
site.use(inline());
site.use(gitInfo());
site.use(highlight());

site.add("assets");

site.preprocess([".html"], (pages) => {
  for (const page of pages) {
    const hash = page.data.gitInfo.hash;
    page.data.footer = `[${hash.slice(0, 7)}](https://github.com/ethmarks/pypescript/commit/${hash})`;
  }
});

site.process([".html"], (pages) => {
  for (const page of pages) {
    for (const h of page.document.querySelectorAll("h2,h3")) {
      if (h.id.endsWith("-1")) h.id = h.id.slice(0, -2);
    }
  }
});

export default site;
