import { Route, Routes } from "react-router";
import { Layout } from "@/components/Layout";
import { HomePage } from "@/features/progress/HomePage";
import { AlphabetPage } from "@/features/alphabet/AlphabetPage";
import { AlphabetQuizPage } from "@/features/alphabet/AlphabetQuizPage";
import { LetterPage } from "@/features/alphabet/LetterPage";
import { LessonListPage } from "@/features/lessons/LessonListPage";
import { LessonPlayer } from "@/features/lessons/LessonPlayer";
import { NumbersPage } from "@/features/numbers/NumbersPage";
import { ReviewPage } from "@/features/review/ReviewPage";
import { SettingsPage } from "@/features/settings/SettingsPage";
import { NotFound } from "@/components/NotFound";

export function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<HomePage />} />
        <Route path="alphabet" element={<AlphabetPage />} />
        <Route path="alphabet/quiz" element={<AlphabetQuizPage />} />
        <Route path="alphabet/:letterId" element={<LetterPage />} />
        <Route path="lecons" element={<LessonListPage />} />
        <Route path="nombres" element={<NumbersPage />} />
        <Route path="revision" element={<ReviewPage />} />
        <Route path="reglages" element={<SettingsPage />} />
        <Route path="*" element={<NotFound />} />
      </Route>
      {/* Le lecteur de leçon est en plein écran, sans la navigation, pour rester concentré. */}
      <Route path="lecons/:lessonId" element={<LessonPlayer />} />
    </Routes>
  );
}
