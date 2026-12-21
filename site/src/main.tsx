import { StrictMode, useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { Home } from './Home';
import { Browse } from './Browse';
import './styles.css';

function App() {
  const [path, setPath] = useState(window.location.pathname);
  useEffect(() => {
    const onPop = () => setPath(window.location.pathname);
    const onClick = (e: MouseEvent) => {
      const a = (e.target as HTMLElement).closest('a');
      if (!a || a.target || e.metaKey || e.ctrlKey || e.shiftKey) return;
      const url = new URL(a.href);
      if (url.origin !== window.location.origin || url.hash) return;
      e.preventDefault();
      window.history.pushState({}, '', url.pathname);
      setPath(url.pathname);
      window.scrollTo(0, 0);
    };
    window.addEventListener('popstate', onPop);
    document.addEventListener('click', onClick);
    return () => {
      window.removeEventListener('popstate', onPop);
      document.removeEventListener('click', onClick);
    };
  }, []);
  useEffect(() => {
    document.title = path.startsWith('/icons') ? 'Browse icons · ML Icons' : 'ML Icons by Mojo Layers';
  }, [path]);
  return path.startsWith('/icons') ? <Browse /> : <Home />;
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>
);
