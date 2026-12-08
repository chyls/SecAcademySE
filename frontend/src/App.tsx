import { BrowserRouter, Route, Routes } from 'react-router-dom'
import { CoursesIntroductionPage } from '@/domains/courses/pages/CoursesIntroductionPage'
import { CoursesModulePage } from '@/domains/courses/pages/CoursesModulePage'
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
            path="/dashboard/courses/introduction"
            element={<CoursesIntroductionPage />}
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
