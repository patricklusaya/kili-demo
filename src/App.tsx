import { Route, Routes } from 'react-router'
import Layout from './components/layout/Layout'
import HomePage from './pages/HomePage'
import RoutesPage from './pages/RoutesPage'
import RouteDetailPage from './pages/RouteDetailPage'
import ComparePage from './pages/ComparePage'
import GuidePage from './pages/GuidePage'
import OperatorsPage from './pages/OperatorsPage'
import QuotePage from './pages/QuotePage'
import FaqPage from './pages/FaqPage'
import NotFoundPage from './pages/NotFoundPage'

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<HomePage />} />
        <Route path="routes" element={<RoutesPage />} />
        <Route path="routes/:slug" element={<RouteDetailPage />} />
        <Route path="compare" element={<ComparePage />} />
        <Route path="climbing-guide" element={<GuidePage />} />
        <Route path="operators" element={<OperatorsPage />} />
        <Route path="quote" element={<QuotePage />} />
        <Route path="faq" element={<FaqPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  )
}
