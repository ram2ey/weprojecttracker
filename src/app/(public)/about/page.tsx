import Link from "next/link";
import { MpProfile } from "@/components/mp-profile";
import { independenceNotice } from "@/lib/operator";
import { pageMetadata } from "@/lib/site";
const executives = [
  ["Isaac Agyemang Agyekum", "Chairman"],
  ["Frank Andoh", "Vice Chairman"],
  ["Solomon Dunyo", "Secretary"],
  ["Mamata Yakubu", "Deputy Secretary"],
  ["Kweku Philip Oppong", "Treasurer"],
  ["Mariam Zakari", "Deputy Treasurer"],
  ["Ebenezer Akumanyi Mawuli", "Communication Officer"],
  ["Frank Praye Awuah", "Deputy Communication Officer"],
  ["Richard Agyapong", "Constituency Organizer"],
  ["Mohammed Abass", "Deputy Constituency Organizer"],
  ["Name not provided", "Zongo Coordinator"],
  ["Confidence Coffie", "Constituency Youth Organizer"],
  ["Stephan Afusah-Essien", "Deputy Constituency Youth Organizer"],
  ["Alhassan Ibrahim", "Current MMDCE"],
  ["Comfort Ali", "Constituency Women Organizer"],
  ["Elizabeth Princess Konotey", "Deputy Constituency Women Organizer"],
];
export const metadata = pageMetadata(
  "About Wassa East",
  "Learn about Wassa East, its constituency leadership, and how project updates are reviewed.",
  "/about",
);
export default function About() {
  return (
    <div className="container section about-page">
      <h1>About Wassa East</h1>
      <div className="about-reading">
        <p>
          Daboase is the district capital of Wassa East in Ghana’s Western
          Region. The district’s four area councils serve Daboase, Ekutuasie,
          Ateiku and Enyinabrem.
        </p>
        <p>
          Farming is part of everyday life here. Communities produce cocoa,
          coffee and oil palm alongside food crops.
        </p>
        <a
          className="text-link"
          href="https://wrcc.gov.gh/wassa-east-district-assembly/"
        >
          Read the Western Regional Co-ordinating Council’s district profile
        </a>
      </div>
      <section
        className="detail-section leadership"
        aria-labelledby="leadership-title"
      >
        <h2 id="leadership-title">MP and Constituency Executives</h2>
        <MpProfile />
        <h3>Constituency executives</h3>
        <ul className="executive-list">
          {executives.map(([name, office]) => (
            <li key={office}>
              <div>
                <h4>{name}</h4>
                <p>{office}</p>
              </div>
            </li>
          ))}
        </ul>
      </section>
      <section className="detail-section about-reading">
        <h2>How project updates are reviewed</h2>
        <p>
          Project records are checked and approved before they are published,
          using information and photographs approved by the Office of the Member
          of Parliament for Wassa East Constituency. The previous approved
          version remains public while changes are prepared.
        </p>
        <p>
          Completed projects require a completion date, summary and photograph.
          Each record identifies its information source and latest approved
          update.
        </p>
        <h2>Who runs this website</h2>
        <p>{independenceNotice}</p>
        <div className="action-row">
          <Link className="text-link" href="/projects">
            Explore projects
          </Link>
          <Link className="text-link" href="/contact">
            Contact the office
          </Link>
        </div>
      </section>
    </div>
  );
}
