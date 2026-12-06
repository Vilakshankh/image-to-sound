import { BrowserRouter, Navigate, Route, Routes } from 'react-router'
import { Tooltip } from './components/ui/tooltip'
import { DawScreen } from './screens/daw/DawScreen'
import { HomeScreen } from './screens/home/HomeScreen'
import { InputScreen } from './screens/input/InputScreen'

export default function App() {
  return (
    <Tooltip.Provider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<HomeScreen />} />
          <Route path="/projects/:id" element={<DawScreen />} />
          <Route path="/projects/:id/layers" element={<InputScreen />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </Tooltip.Provider>
  )
}
