import { lazy, Suspense, useEffect } from 'react'
import { Route, Routes, useLocation } from 'react-router-dom'
import { Header } from './components/Header'
import { Loader } from './components/Loader'
import { MobileBar } from './components/MobileBar'
import { PageHead } from './components/PageHead'
import { RouteTransition } from './components/RouteTransition'
import { SmoothScrollProvider } from './components/SmoothScrollProvider'
import { ScrollTrigger } from './lib/gsap'
import { HomePage } from './pages/HomePage'

const CategoryDetailPage = lazy(() =>
  import('./pages/CategoryDetailPage').then((m) => ({
    default: m.CategoryDetailPage,
  })),
)

const VisitScreen = lazy(() =>
  import('./components/VisitScreen').then((m) => ({
    default: m.VisitScreen,
  })),
)

function ScrollTriggerCleanup() {
  const location = useLocation()

  useEffect(() => {
    return () => {
      ScrollTrigger.getAll().forEach((st) => st.kill())
    }
  }, [location.pathname])

  return null
}

export function App() {
  return (
    <SmoothScrollProvider>
      <PageHead />
      <ScrollTriggerCleanup />
      <Loader />
      <Header />
      <RouteTransition />
      <div id="main-content">
        <Suspense
          fallback={
            <div className="min-h-[100svh] bg-[var(--color-porcelain)]" />
          }
        >
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route
              path="/laser"
              element={<CategoryDetailPage slug="laser" />}
            />
            <Route path="/skin" element={<CategoryDetailPage slug="skin" />} />
            <Route path="/hair" element={<CategoryDetailPage slug="hair" />} />
            <Route
              path="/cosmetic"
              element={<CategoryDetailPage slug="cosmetic" />}
            />
            <Route
              path="/visit"
              element={
                <main>
                  <VisitScreen />
                </main>
              }
            />
            <Route path="*" element={<HomePage />} />
          </Routes>
        </Suspense>
      </div>
      <MobileBar />
    </SmoothScrollProvider>
  )
}

export default App
