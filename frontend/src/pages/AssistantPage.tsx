import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { useAuth } from "../auth";
import AssistantPanel, { AssistantLesson } from "../components/AssistantPanel";
import { learnLesson } from "../assistantStream";
import { applyPageMeta } from "../seo";

/**
 * Where "Ask Claude about this lesson" on learn.sarvaikam.com lands: /assistant?lesson=<topic>/<slug>.
 * The lesson text is read from the Learn site's public JSON; the conversation uses the app's sign-in.
 */
export default function AssistantPage() {
  const [params] = useSearchParams();
  const { user, ready } = useAuth();
  const target = learnLesson(params.get("lesson"));
  const [lesson, setLesson] = useState<AssistantLesson | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    applyPageMeta({ title: "Ask Claude | Sarvaikam", description: "Ask Claude about a Sarvaikam lesson.", url: `${window.location.origin}/assistant` });
  }, []);

  useEffect(() => {
    setLesson(null);
    setFailed(false);
    if (!target) return;
    let active = true;
    fetch(target.json)
      .then((res) => (res.ok ? res.json() : Promise.reject(new Error(String(res.status)))))
      .then((data: { title?: unknown; contentMd?: unknown; topicName?: unknown }) => {
        if (!active) return;
        if (typeof data.title !== "string" || typeof data.contentMd !== "string") throw new Error("not a lesson");
        setLesson({
          title: data.title,
          topic: typeof data.topicName === "string" ? data.topicName : target.topic,
          text: data.contentMd,
        });
      })
      .catch(() => { if (active) setFailed(true); });
    return () => { active = false; };
  }, [target?.json]);

  const next = `/assistant${target ? `?lesson=${target.topic}/${target.slug}` : ""}`;
  return (
    <section className="mx-auto max-w-3xl">
      <p className="text-callout font-medium text-muted">Ask Claude</p>
      <h1 className="mt-2 text-headline font-semibold">{lesson?.title ?? "Ask about a lesson"}</h1>
      {target && (
        <p className="mt-3">
          <a className="link" href={target.page}>Back to the lesson on Learn</a>
        </p>
      )}
      {!target && <p className="mt-6 text-muted">Open this page from a lesson's "Ask Claude" button on learn.sarvaikam.com.</p>}
      {failed && <p role="alert" className="mt-6">That lesson could not be loaded. Go back to it and try again.</p>}
      {ready && !user && (
        <div className="mt-6 space-y-3">
          <p>Sign in to ask Claude about this lesson.</p>
          <Link className="btn" to={`/login?next=${encodeURIComponent(next)}`}>Sign in</Link>
        </div>
      )}
      {user && lesson && <AssistantPanel lesson={lesson} />}
    </section>
  );
}
