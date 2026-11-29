import { Routes, Route } from 'react-router-dom'
import Layout from './components/Layout'
import Home from './pages/Home'
import ComingSoon from './pages/ComingSoon'

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route path="/" element={<Home />} />
        <Route path="/menu" element={<ComingSoon title="Today’s Menu" />} />
        <Route path="/gwa" element={<ComingSoon title="GWA Calculator" />} />
        <Route path="/brew" element={<ComingSoon title="Brew" />} />
        <Route path="/notebook" element={<ComingSoon title="Notebook" />} />
        <Route path="/roast" element={<ComingSoon title="Roast" />} />
        <Route path="/tab" element={<ComingSoon title="The Tab" />} />
      </Route>
    </Routes>
  )
}