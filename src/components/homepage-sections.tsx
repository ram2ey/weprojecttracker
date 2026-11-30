import { Download, Play, Smartphone } from "lucide-react";
import { ViewTransition } from "react";
import { FadeImage } from "./fade-image";
import Link from "next/link";
import { publishedNews } from "@/lib/news/service";
import { isDesignPreview } from "@/lib/env";
import { storeListing } from "@/lib/store-listing";
import { androidApk, apkPagePath } from "@/lib/android-apk";
import { sampleStories } from "@/lib/news/samples";

export async function HomeNews() {
  const published = await publishedNews();
  const sample = !published.length && isDesignPreview();
  const stories = sample ? sampleStories : published;
  return (
    <section className="home-news" aria-labelledby="news-title">
      <div className="container section">
        <h2 id="news-title">News &amp; Features</h2>
        <NewsGrid stories={stories} sample={sample} />
      </div>
    </section>
  );
}

type NewsCard = {
  id: string;
  kind: string;
  date: string;
  title: string;
  summary: string;
  photo: string;
  caption: string;
  project: string;
};
export function NewsGrid({
  stories,
  sample = false,
  as: Heading = "h3",
}: {
  stories: NewsCard[];
  sample?: boolean;
  as?: "h2" | "h3";
}) {
  const dateFormat = new Intl.DateTimeFormat("en-GB", {
    dateStyle: "long",
    timeZone: "UTC",
  });
  return (
    <div className="home-news-grid">
      {!stories.length && (
        <p>Updates will appear here as they are published.</p>
      )}
      {stories.map((story) => (
        <article key={story.id}>
          {story.photo && (
            // The photo carries over into the story page (app only).
            <ViewTransition
              name={"news-photo-" + story.id}
              share="morph"
              default="none"
            >
              <FadeImage
                className="news-photo"
                src={story.photo}
                alt={story.caption}
                width={640}
                height={480}
                loading="lazy"
                unoptimized
              />
            </ViewTransition>
          )}
          <div className="story-meta">
            <span>
              {sample ? "Sample " + story.kind.toLowerCase() : story.kind}
            </span>
            <time dateTime={story.date}>
              {dateFormat.format(new Date(story.date))}
            </time>
          </div>
          <Heading>{story.title}</Heading>
          <p>{story.summary}</p>
          <Link
            className="text-link"
            href={"/news/" + story.id}
            aria-label={"Read more about " + story.title}
            transitionTypes={["nav-forward"]}
          >
            Read more
          </Link>
          {story.project && (
            <Link
              className="text-link"
              href={"/projects/" + story.project}
              transitionTypes={["nav-forward"]}
            >
              View project
            </Link>
          )}
        </article>
      ))}
    </div>
  );
}

export function AppDownloads() {
  const google = storeListing("google", process.env.GOOGLE_PLAY_URL);
  const apple = storeListing("apple", process.env.APP_STORE_URL);
  const apk = androidApk();
  const android = Boolean(google || apk);
  const GoogleBadge = google ? "a" : "span",
    AppleBadge = apple ? "a" : "span";
  return (
    <section className="mobile-app-section" aria-labelledby="mobile-app-title">
      <div className="container app-download-layout">
        <div>
          <h2 id="mobile-app-title">
            Download the Wassa East Project Tracker app
          </h2>
          <p>
            {android && apple
              ? "Available for Android and iOS."
              : android
                ? "Available for Android. iOS coming soon."
                : apple
                  ? "Available for iOS. Android coming soon."
                  : "Coming to Android and iOS."}
          </p>
        </div>
        <div className="store-badges">
          <GoogleBadge className="store-badge" href={google}>
            <Play aria-hidden="true" fill="currentColor" />
            <span>
              <small>Get it on</small>Google Play
            </span>
          </GoogleBadge>
          {apk && (
            <Link className="store-badge" href={apkPagePath}>
              <Download aria-hidden="true" />
              <span>
                <small>Download the</small>Android APK
              </span>
            </Link>
          )}
          <AppleBadge className="store-badge" href={apple}>
            <Smartphone aria-hidden="true" />
            <span>
              <small>Download on the</small>App Store
            </span>
          </AppleBadge>
        </div>
      </div>
    </section>
  );
}
