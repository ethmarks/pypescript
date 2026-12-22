import lume from "@lumeland/lume";
import theme from "@lumeland/theme-simple-wiki";
import inline from "@lumeland/plugin-inline";
import gitInfo from "@lumeland/plugin-git-info";

const site = lume({
  location: new URL("https://pypescript.ethmarks.com/"),
});

site.use(theme());
site.use(inline());
site.use(gitInfo());
site.add("assets");

site.preprocess([".html"], (pages) => {
  for (const page of pages) {
    const hash = page.data.gitInfo.hash;
    page.data.footer = `[${hash.slice(0, 7)}](https://github.com/ethmarks/pypescript/commit/${hash})`;
  }
});

export default site;
