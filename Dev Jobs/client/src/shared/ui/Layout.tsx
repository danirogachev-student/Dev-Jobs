import { Outlet } from 'react-router-dom';
import { Navbar } from './Navbar';

/** App shell: persistent navbar + routed page content. */
export function Layout() {
  return (
    <>
      <Navbar />
      <main className="container page">
        <Outlet />
      </main>
    </>
  );
}
