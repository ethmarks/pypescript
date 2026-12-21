import lume from "@lumeland/lume";
import theme from "@lumeland/theme-simple-wiki";

const site = lume();

site.use(theme());
site.add("assets/maplemono.woff2");

export default site;
