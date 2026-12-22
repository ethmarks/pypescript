import lume from "@lumeland/lume";
import theme from "@lumeland/theme-simple-wiki";
import inline from "@lumeland/plugin-inline";

const site = lume({
  location: new URL("https://pypescript.ethmarks.com/"),
});

site.use(theme());
site.use(inline());
site.add("assets");

export default site;
