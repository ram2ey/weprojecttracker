import { FavouriteProjects } from "@/components/content/favourite-projects";
import { pageMetadata } from "@/lib/site";

export const metadata = {
  ...pageMetadata(
    "Favourites",
    "Projects saved in this browser.",
    "/favourites",
  ),
  robots: { index: false, follow: true },
};
export default function FavouritesPage() {
  return (
    <div className="container section directory">
      {/* The app calls this tab Saved and has no "browser" to speak of. */}
      <h1>
        <span className="web-only">Favourites</span>
        <span className="app-only">Saved</span>
      </h1>
      <p>
        <span className="web-only">
          Your favourites are saved in this browser. Clearing site data clears
          your list.
        </span>
        <span className="app-only">
          Projects you save with the heart stay on this phone.
        </span>
      </p>
      <FavouriteProjects />
    </div>
  );
}
