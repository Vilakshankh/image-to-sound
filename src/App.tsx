import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router'
import { PageTransition } from './components/PageTransition'
import { Tooltip } from './components/ui/tooltip'
import { DawScreen } from './screens/daw/DawScreen'
import { FocusScreen } from './screens/focus/FocusScreen'
import { HomeScreen } from './screens/home/HomeScreen'
import { InputScreen } from './screens/input/InputScreen'

function AnimatedRoutes() {
  const location = useLocation()
  return (
    <PageTransition>
      <Routes location={location}>
        <Route path="/" element={<HomeScreen />} />
        <Route path="/projects/:id" element={<FocusScreen />} />
        <Route path="/projects/:id/layers" element={<InputScreen />} />
        <Route path="/projects/:id/studio" element={<DawScreen />} />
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
