import {
  Check,
  CheckCircle2,
  ChevronDown,
  Clock,
  Layers,
  Lock,
  PlayCircle,
} from "lucide-react";
import { useState } from "react";
import { Link, useLocation, useParams } from "react-router-dom";
import { enrollInCourse, getCourse } from "@/api/courses";
import { getMyEnrollments } from "@/api/enrollments";
import { messageOf } from "@/api/client";
import { useAuth } from "@/auth/AuthContext";
import { ErrorState, LoadingState } from "@/components/app/LoadingState";
import { CourseCover } from "@/components/course/CourseCover";
import { LevelLabel } from "@/components/course/LevelLabel";
import { Alert } from "@/components/ui/alert";
import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { useApi } from "@/hooks/useApi";
import {
  categoryStyle,
  formatDate,
  formatDuration,
  plural,
  statusLabels,
} from "@/lib/course";
import { initialsOf } from "@/lib/user";

// La carte d'action à droite : elle dépend de qui regarde le cours
function EnrollCard({ course, enrollment, onEnrolled }) {
  const { user } = useAuth();
  const location = useLocation();
  const [enrolling, setEnrolling] = useState(false);
  const [error, setError] = useState(null);

  const lessons = course.modules.flatMap((module) => module.lessons);
  const completedIds = enrollment?.completed_lesson_ids ?? [];
  // La première leçon pas encore terminée (ou la première tout court)
  const nextLesson =
    lessons.find((lesson) => !completedIds.includes(lesson.id)) ?? lessons[0];
  const isOwner =
    user && (user.role === "admin" || user.id === course.teacher_id);

  async function handleEnroll() {
    setEnrolling(true);
    setError(null);
    try {
      await enrollInCourse(course.id);
      await onEnrolled();
    } catch (err) {
      setError(err);
    } finally {
      setEnrolling(false);
    }
  }

  let action;
  if (!user) {
    action = (
      <Button asChild size="lg" className="mt-4 w-full">
        <Link to="/login" state={{ from: location.pathname }}>
          Se connecter pour s’inscrire
        </Link>
      </Button>
    );
  } else if (isOwner) {
    action = (
      <Button asChild size="lg" className="mt-4 w-full">
        <Link to={`/teacher/courses/${course.id}/builder`}>
          Organiser le cours
        </Link>
      </Button>
    );
  } else if (user.role !== "learner") {
    action = (
      <p className="mt-4 text-sm text-muted-foreground">
        Seuls les comptes apprenants peuvent s’inscrire à un cours.
      </p>
    );
  } else if (enrollment) {
    action = (
      <>
        <p className="mt-4 flex items-center gap-2 text-sm font-semibold text-success">
          <CheckCircle2 aria-hidden="true" className="size-4" />
          Inscrit · {enrollment.progress.percent} % terminé
        </p>
        {nextLesson && (
          <Button asChild size="lg" className="mt-3 w-full">
            <Link to={`/learner/courses/${course.id}/lessons/${nextLesson.id}`}>
              <PlayCircle aria-hidden="true" />
              {completedIds.length > 0
                ? "Continuer le cours"
                : "Commencer le cours"}
            </Link>
          </Button>
        )}
      </>
    );
  } else {
    action = (
      <Button
        size="lg"
        className="mt-4 w-full"
        onClick={handleEnroll}
        disabled={enrolling || lessons.length === 0}
      >
        {enrolling ? "Inscription…" : "S’inscrire au cours"}
      </Button>
    );
  }

  return (
    <Card className="overflow-hidden p-2">
      <CourseCover
        course={course}
        className="aspect-[16/10] w-full rounded-[1.4rem]"
      />{" "}
      <div className="p-4">
        <p className="text-brand font-display text-3xl font-semibold">
          Gratuit
        </p>
        {error && (
          <Alert variant="destructive" className="mt-4">
            <p>
              {messageOf(error)}{" "}
              {error.code === "EMAIL_NOT_VERIFIED" && (
                <Link to="/verify-email" className="font-semibold underline">
                  Vérifier mon adresse
                </Link>
              )}
            </p>
          </Alert>
        )}
        {action}
        <ul className="mt-6 space-y-2.5 text-sm">
          <li className="flex items-center gap-2.5">
            <Check
              aria-hidden="true"
              className="size-4 text-success"
              strokeWidth={3}
            />
            {plural(lessons.length, "leçon")} en accès libre
          </li>
          <li className="flex items-center gap-2.5">
            <Check
              aria-hidden="true"
              className="size-4 text-success"
              strokeWidth={3}
            />
            Progression enregistrée
          </li>
          <li className="flex items-center gap-2.5">
            <Check
              aria-hidden="true"
              className="size-4 text-success"
              strokeWidth={3}
            />
            Textes et vidéos
          </li>
        </ul>
        <p className="mt-5 text-xs text-muted-foreground">
          {course.published_at
            ? `Publié le ${formatDate(course.published_at)}`
            : statusLabels[course.status]}
        </p>
      </div>
    </Card>
  );
}

export function CourseDetailPage() {
  const { id } = useParams();
  const { user } = useAuth();
  const courseState = useApi(() => getCourse(id), [id, user?.id]);
  // Seul un apprenant a des inscriptions : on cherche la sienne pour ce cours
  const enrollments = useApi(
    () => (user?.role === "learner" ? getMyEnrollments() : Promise.resolve([])),
    [user?.id],
  );

  if (courseState.error) {
    return (
      <div className="mx-auto max-w-3xl px-3 pt-12 sm:px-6">
        <ErrorState error={courseState.error} onRetry={courseState.reload} />
        <Link
          to="/catalog"
          className="text-sm font-semibold text-accent-foreground hover:underline"
        >
          Retour au catalogue
        </Link>
      </div>
    );
  }
  if (!courseState.data) return <LoadingState label="Chargement du cours…" />;

  const course = courseState.data;
  const enrollment =
    (enrollments.data ?? []).find((item) => item.course.id === course.id) ??
    null;
  const completedIds = enrollment?.completed_lesson_ids ?? [];
  const lessons = course.modules.flatMap((module) => module.lessons);
  const totalMinutes = lessons.reduce(
    (total, lesson) => total + (lesson.duration_minutes ?? 0),
    0,
  );
  const style = categoryStyle(course.category);
  const locked = course.content_locked;
  // Les leçons s'ouvrent dans le lecteur pour un apprenant inscrit
  const canOpenLessons = !locked && user?.role === "learner" && enrollment;

  async function handleEnrolled() {
    // Après l'inscription, le cours se déverrouille : on relit le cours et l'inscription
    courseState.reload();
    enrollments.reload();
  }

  return (
    <div className="mx-auto max-w-7xl px-3 pt-10 sm:px-6">
      <nav aria-label="Fil d’Ariane" className="text-sm text-muted-foreground">
        <Link to="/catalog" className="hover:text-foreground">
          Catalogue
        </Link>
        {course.category && (
          <>
            <span className="mx-2">/</span>
            <Link
              to={`/catalog?category_id=${course.category.id}`}
              className="hover:text-foreground"
            >
              {course.category.name}
            </Link>
          </>
        )}
      </nav>

      <div className="mt-6 grid grid-cols-[minmax(0,1fr)] gap-10 lg:grid-cols-[1fr_22rem]">
        <div>
          {course.category && (
            <span
              className={`inline-flex items-center gap-2 text-sm font-semibold ${style.text}`}
            >
              <span
                aria-hidden="true"
                className={`size-2 rounded-full ${style.dot}`}
              />
              {course.category.name}
            </span>
          )}
          <h1 className="mt-3 text-4xl leading-tight font-semibold sm:text-5xl">
            {course.title}
          </h1>
          <p className="mt-4 max-w-2xl text-lg leading-relaxed whitespace-pre-line text-muted-foreground">
            {course.description || "Pas encore de description."}
          </p>
          <div className="mt-6 flex flex-wrap items-center gap-2">
            <Badge variant="glass">
              <LevelLabel level={course.level} className={style.text} />
            </Badge>
            <Badge variant="glass">
              <Layers aria-hidden="true" />
              {plural(course.modules.length, "module")} ·{" "}
              {plural(lessons.length, "leçon")}
            </Badge>
            {totalMinutes > 0 && (
              <Badge variant="glass">
                <Clock aria-hidden="true" />
                {formatDuration(totalMinutes)}
              </Badge>
            )}
            {course.status !== "published" && (
              <Badge variant="warning">{statusLabels[course.status]}</Badge>
            )}
          </div>

          <section aria-labelledby="program-title" className="mt-12">
            <h2 id="program-title" className="mb-5 text-2xl font-semibold">
              Programme
            </h2>
            {locked && (
              <Alert variant="warning" className="mb-5">
                <Lock aria-hidden="true" />
                <p>
                  Le sommaire est visible par tous.{" "}
                  <span className="font-semibold">
                    Inscris-toi pour ouvrir les leçons
                  </span>{" "}
                  et enregistrer ta progression.
                </p>
              </Alert>
            )}
            {course.modules.length === 0 && (
              <p className="text-muted-foreground">
                Ce cours n’a pas encore de module.
              </p>
            )}

            {/* Chaque module se replie avec <details> (aucun useState) */}
            <div className="space-y-3">
              {course.modules.map((module, index) => (
                <details
                  key={module.id}
                  open={index === 0}
                  className="glass group overflow-hidden rounded-2xl"
                >
                  <summary className="flex items-center gap-3 px-5 py-4">
                    <span className="grid size-8 shrink-0 place-items-center rounded-full bg-secondary font-display text-sm font-semibold">
                      {index + 1}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block font-display text-[15px] font-semibold">
                        {module.title}
                      </span>
                      <span className="block text-xs text-muted-foreground">
                        {plural(module.lessons.length, "leçon")}
                      </span>
                    </span>
                    <ChevronDown
                      aria-hidden="true"
                      className="size-4 shrink-0 text-muted-foreground transition-transform group-open:rotate-180"
                    />
                  </summary>
                  <ul className="space-y-0.5 border-t border-border p-1.5">
                    {module.lessons.map((lesson) => {
                      const done = completedIds.includes(lesson.id);
                      const row = (
                        <>
                          {locked ? (
                            <Lock
                              aria-label="Verrouillée"
                              className="size-4 shrink-0 text-muted-foreground"
                            />
                          ) : done ? (
                            <CheckCircle2
                              aria-label="Terminée"
                              className="size-4 shrink-0 text-success"
                            />
                          ) : (
                            <PlayCircle
                              aria-label="Disponible"
                              className="size-4 shrink-0 text-primary"
                            />
                          )}
                          <span className="flex-1">{lesson.title}</span>
                          {lesson.duration_minutes > 0 && (
                            <span className="text-xs text-muted-foreground">
                              {formatDuration(lesson.duration_minutes)}
                            </span>
                          )}
                        </>
                      );
                      return (
                        <li key={lesson.id}>
                          {canOpenLessons ? (
                            <Link
                              to={`/learner/courses/${course.id}/lessons/${lesson.id}`}
                              className="flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm hover:bg-secondary"
                            >
                              {row}
                            </Link>
                          ) : (
                            <div className="flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm">
                              {row}
                            </div>
                          )}
                        </li>
                      );
                    })}
                  </ul>
                </details>
              ))}
            </div>
          </section>

          {course.teacher && (
            <Card className="mt-10 flex items-center gap-4 p-5">
              <Avatar initials={initialsOf(course.teacher.name)} size="lg" />
              <div>
                <p className="text-xs text-muted-foreground">Ton formateur</p>
                <p className="font-display text-lg font-semibold">
                  {course.teacher.name}
                </p>
              </div>
            </Card>
          )}
        </div>

        {/* Carte d'inscription, collée en haut au défilement */}
        <aside className="order-first lg:order-none lg:sticky lg:top-24 lg:self-start">
          <EnrollCard
            course={course}
            enrollment={enrollment}
            onEnrolled={handleEnrolled}
          />
        </aside>
      </div>
    </div>
  );
}
