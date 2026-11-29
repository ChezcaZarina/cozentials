import { Routes, Route } from 'react-router-dom'
import Layout from './components/Layout'
import ProtectedRoute from './components/ProtectedRoute'
import Home from './pages/Home'
import Login from './pages/Login'
import ComingSoon from './pages/ComingSoon'
import Menu from './pages/Menu'

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route element={<ProtectedRoute />}>
        <Route element={<Layout />}>
          <Route path="/" element={<Home />} />
         <Route path="/menu" element={<Menu />} />
          <Route path="/gwa" element={<ComingSoon title="GWA Calculator" />} />
          <Route path="/brew" element={<ComingSoon title="Brew" />} />
          <Route path="/notebook" element={<ComingSoon title="Notebook" />} />
          <Route path="/roast" element={<ComingSoon title="Roast" />} />
          <Route path="/tab" element={<ComingSoon title="The Tab" />} />
        </Route>
      </Route>
    </Routes>
  )
}