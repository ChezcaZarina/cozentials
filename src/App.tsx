import { Navigate, Route, Routes } from 'react-router-dom'
import Layout from './components/Layout'
import ProtectedRoute from './components/ProtectedRoute'
import Home from './pages/Home'
import Login from './pages/Login'
import Menu from './pages/Menu'
import Gwa from './pages/Gwa'
import Brew from './pages/Brew'
import Notebook from './pages/Notebook'
import Roast from './pages/Roast'
import Tab from './pages/Tab'
import Settings from './pages/Settings'

export default function App() {
  return (
    <Routes>
      <Route path='/login' element={<Login />} />
      <Route element={<ProtectedRoute />}>
        <Route element={<Layout />}>
          <Route path='/' element={<Home />} />
          <Route path='/menu' element={<Menu />} />
          <Route path='/gwa' element={<Gwa />} />
          <Route path='/brew' element={<Brew />} />
          <Route path='/notebook' element={<Notebook />} />
          <Route path='/roast' element={<Roast />} />
          <Route path='/tab' element={<Tab />} />
          <Route path='/settings' element={<Settings />} />
        </Route>
      </Route>
      <Route path='*' element={<Navigate to='/' replace />} />
    </Routes>
  )
}