import { BrowserRouter, Routes, Route } from 'react-router-dom'
import HomePage from './pages/HomePage'
import PatientPage from './pages/PatientPage'

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/patient/:id" element={<PatientPage />} />
      </Routes>
    </BrowserRouter>
  )
}
