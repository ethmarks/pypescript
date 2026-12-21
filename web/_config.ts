import lume from "@lumeland/lume";
import theme from "@lumeland/theme-simple-wiki";

const site = lume();

site.use(theme());

export default site;
