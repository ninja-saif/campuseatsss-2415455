import OfflineBanner from './OfflineBanner.jsx'
import { Suspense } from 'react'
import { Outlet } from 'react-router'
import Header from './Header.jsx'
import Footer from './Footer.jsx'
import { Loading } from './Status.jsx'
import ReloadPrompt from './ReloadPrompt.jsx'

// Wraps every page. <Outlet /> is where the page for the current URL appears.
function Layout() {
  return (
    <>
      <Header />
      <OfflineBanner />
      <main className="container">
        <Suspense fallback={<Loading />}>
          <Outlet />
        </Suspense>
      </main>
      <Footer />
      <ReloadPrompt />
    </>
  )
}

export default Layout