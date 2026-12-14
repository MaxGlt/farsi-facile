import type { Lesson } from "@/schemas/content";

/** Une leçon est ouverte quand toutes ses leçons prérequises sont terminées. */
export function isLessonUnlocked(lesson: Lesson, completed: Readonly<Record<string, unknown>>): boolean {
  return lesson.prerequisites.every((id) => id in completed);
}

/** Prochaine leçon à faire : la première ouverte et non terminée. */
export function nextLesson(lessons: readonly Lesson[], completed: Readonly<Record<string, unknown>>): Lesson | undefined {
  return lessons.find((l) => !(l.id in completed) && isLessonUnlocked(l, completed));
}
