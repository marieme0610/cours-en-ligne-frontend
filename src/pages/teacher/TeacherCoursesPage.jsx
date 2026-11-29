import { Plus, Trash2 } from "lucide-react";
import { useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { messageOf } from "@/api/client";
import { deleteCourse, listCourses } from "@/api/courses";
import { ErrorState, LoadingState } from "@/components/app/LoadingState";
import { CourseCover } from "@/components/course/CourseCover";
import { Alert } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { useApi } from "@/hooks/useApi";
import {
  formatDuration,
  plural,
  statusLabels,
  statusVariants,
} from "@/lib/course";
import { cn } from "@/lib/utils";

const tabs = [
  { status: "", label: "Tous" },
  { status: "published", label: "Publiés" },
  { status: "draft", label: "Brouillons" },
  { status: "archived", label: "Archivés" },
];

function TeacherCourseCard({ course, onDeleted }) {
  const [confirming, setConfirming] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState("");

  async function handleDelete() {
    setDeleting(true);
    setError("");
    try {
      await deleteCourse(course.id);
      onDeleted(course.id);
    } catch (err) {
      setError(messageOf(err));
      setDeleting(false);
    }
  }

  return (
    <Card as="li" className="flex flex-col overflow-hidden p-2">
      <CourseCover
        course={course}
        className="aspect-[16/8] w-full rounded-[1.4rem]"
      />{" "}
      <div className="flex flex-1 flex-col px-3.5 pt-4 pb-3">
        <Badge variant={statusVariants[course.status]}>
          {statusLabels[course.status]}
        </Badge>
        <h2 className="mt-2.5 text-[1.05rem] leading-snug font-semibold">
          {course.title}
        </h2>
        <p className="mt-1 text-xs text-muted-foreground">
          {plural(course.modules_count ?? 0, "module")} ·{" "}
          {plural(course.lessons_count ?? 0, "leçon")}
          {course.duration_minutes > 0 &&
            ` · ${formatDuration(course.duration_minutes)}`}
        </p>
        {error && (
          <Alert variant="destructive" className="mt-3">
            <p>{error}</p>
          </Alert>
        )}
        <div className="mt-auto flex flex-wrap gap-2 pt-5">
          {confirming ? (
            <>
              <span className="w-full text-sm">Supprimer ce brouillon ?</span>
              <Button
                size="sm"
                variant="destructive"
                onClick={handleDelete}
                disabled={deleting}
              >
                {deleting ? "Suppression…" : "Oui, supprimer"}
              </Button>
              <Button
                size="sm"
                variant="ghost"
                onClick={() => setConfirming(false)}
              >
                Annuler
              </Button>
            </>
          ) : (
            <>
              <Button asChild size="sm">
                <Link to={`/teacher/courses/${course.id}/builder`}>
                  Organiser
                </Link>
              </Button>
              <Button asChild size="sm" variant="glass">
                <Link to={`/teacher/courses/${course.id}/edit`}>Modifier</Link>
              </Button>
              {course.status === "published" && (
                <Button asChild size="sm" variant="glass">
                  <Link to={`/teacher/courses/${course.id}/enrollments`}>
                    Inscrits
                  </Link>
                </Button>
              )}
              {/* Le back n'autorise la suppression que d'un brouillon */}
              {course.status === "draft" && (
                <Button
                  size="sm"
                  variant="destructive"
                  onClick={() => setConfirming(true)}
                >
                  <Trash2 />
                  Supprimer
                </Button>
              )}
            </>
          )}
        </div>
      </div>
    </Card>
  );
}

export function TeacherCoursesPage() {
  const [searchParams] = useSearchParams();
  const status = searchParams.get("status") ?? "";
  // mine=true : seulement mes cours, brouillons compris
  const { data, loading, error, reload, setData } = useApi(
    () => listCourses({ mine: "true", per_page: 100 }),
    [],
  );

  const courses = data?.data ?? [];
  const countOf = (value) =>
    value
      ? courses.filter((course) => course.status === value).length
      : courses.length;
  const visible = status
    ? courses.filter((course) => course.status === status)
    : courses;

  function handleDeleted(courseId) {
    setData((current) => ({
      ...current,
      data: current.data.filter((course) => course.id !== courseId),
    }));
  }

  return (
    <>
      <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-3xl font-semibold sm:text-4xl">Mes cours</h1>
          <p className="mt-2 text-muted-foreground">
            Seuls les brouillons peuvent être supprimés.
          </p>
        </div>
        <Button asChild>
          <Link to="/teacher/courses/new">
            <Plus />
            Nouveau cours
          </Link>
        </Button>
      </div>

      {/* Filtres en liens : chaque statut a sa propre URL */}
      <nav
        aria-label="Filtrer par statut"
        className="glass mb-6 inline-flex flex-wrap gap-1 rounded-full p-1"
      >
        {tabs.map((tab) => (
          <Link
            key={tab.label}
            to={
              tab.status
                ? `/teacher/courses?status=${tab.status}`
                : "/teacher/courses"
            }
            aria-current={status === tab.status ? "page" : undefined}
            className={cn(
              "rounded-full px-4 py-1.5 text-sm font-semibold",
              status === tab.status
                ? "brand"
                : "text-muted-foreground hover:text-foreground",
            )}
          >
            {tab.label}{" "}
            {data && <span className="opacity-60">{countOf(tab.status)}</span>}
          </Link>
        ))}
      </nav>

      {error && <ErrorState error={error} onRetry={reload} />}
      {loading && !data && <LoadingState label="Chargement de tes cours…" />}
      {data && visible.length === 0 && (
        <Card className="px-6 py-12 text-center">
          <p className="font-semibold">
            {courses.length === 0
              ? "Tu n’as pas encore de cours."
              : "Aucun cours avec ce statut."}
          </p>
          {courses.length === 0 && (
            <Button asChild className="mt-5">
              <Link to="/teacher/courses/new">
                <Plus />
                Créer mon premier cours
              </Link>
            </Button>
          )}
        </Card>
      )}

      <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {visible.map((course) => (
          <TeacherCourseCard
            key={course.id}
            course={course}
            onDeleted={handleDeleted}
          />
        ))}
      </ul>
    </>
  );
}
