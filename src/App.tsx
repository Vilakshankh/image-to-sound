import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router'
import { PageTransition } from './components/PageTransition'
import { Tooltip } from './components/ui/tooltip'
import { HomeScreen } from './screens/home/HomeScreen'
import { InputScreen } from './screens/input/InputScreen'
import { PlayScreen, StudioRedirect } from './screens/play/PlayScreen'

function AnimatedRoutes() {
  const location = useLocation()
  return (
    <PageTransition>
      <Routes location={location}>
        <Route path="/" element={<HomeScreen />} />
        <Route path="/projects/:id" element={<PlayScreen />} />
        <Route path="/projects/:id/layers" element={<InputScreen />} />
        <Route path="/projects/:id/studio" element={<StudioRedirect />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </PageTransition>
  )
}

export default function App() {
  return (
    <Tooltip.Provider>
      <BrowserRouter>
        <AnimatedRoutes />
      </BrowserRouter>
    </Tooltip.Provider>
  )
}
