import { Link, useLocation, useNavigate } from "react-router-dom";
import Icon from "./Icon";

const LOOK = "link -my-3 inline-flex min-h-11 items-center gap-1 text-caption";

/**
 * The way back from a page that isn't in the main navigation (Settings, Accessibility, the legal pages, the design
 * system). On a phone those pages are reached from the More sheet, and without this the only way out was to open
 * the sheet again. Arrived from inside the site, it goes back one step, to wherever the learner was; opened
 * directly (a bookmark, a link from elsewhere), there is no step to go back to, so it goes Home.
 */
export default function BackLink() {
  const navigate = useNavigate();
  // React Router gives the first entry of a visit the key "default"; any page reached inside the site has its own.
  const cameFromSite = useLocation().key !== "default";
  return cameFromSite ? (
    <button type="button" className={LOOK} onClick={() => navigate(-1)}>
      <Icon name="chevron" className="h-3 w-3 rotate-180" />
      Back
    </button>
  ) : (
    <Link to="/" className={LOOK}>
      <Icon name="chevron" className="h-3 w-3 rotate-180" />
      Home
    </Link>
  );
}
