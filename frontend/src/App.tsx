import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { CoursesModulePage } from '@/domains/courses/pages/CoursesModulePage'
import { defaultCourseModule } from '@/domains/courses/data/modules'
import { AIAssistantPage } from '@/domains/dashboard/pages/AIAssistantPage'
import { DashboardHomePage } from '@/domains/dashboard/pages/DashboardHomePage'
import { LeaderboardPage } from '@/domains/dashboard/pages/LeaderboardPage'
import { LandingPage } from '@/domains/landing/pages/LandingPage'
import { ProfilePage } from '@/domains/profile/pages/ProfilePage'
import { ProtectedRoute } from '@/shared/components/ProtectedRoute'

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<LandingPage />} />

        <Route element={<ProtectedRoute />}>
          <Route path="/dashboard" element={<DashboardHomePage />} />
          <Route
            path="/dashboard/courses"
            element={<Navigate to={`/dashboard/courses/${defaultCourseModule.slug}`} replace />}
          />
          <Route path="/dashboard/courses/:slug" element={<CoursesModulePage />} />
          <Route path="/dashboard/leaderboard" element={<LeaderboardPage />} />
          <Route path="/dashboard/ai-assistant" element={<AIAssistantPage />} />
          <Route path="/dashboard/profile" element={<ProfilePage />} />
        </Route>
      </Routes>
    </BrowserRouter>
  )
}

export default App
