import './styles/tokens.css';
import './styles/base.css';
import './styles/layout.css';
import './styles/components.css';

import Lenis from 'lenis';
import { renderHeader } from './components/navigation.js';
import { renderFooter } from './components/footer.js';
import { runBootIntro } from './components/BootIntro.js';
import { createRouter } from './router.js';

function bootstrap() {
  const reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;

  let lenis = null;
  if (!reducedMotion) {
    lenis = new Lenis({
      lerp: 0.105,
      wheelMultiplier: 1.15,
      smoothWheel: true,
    });
    document.documentElement.classList.add('lenis', 'lenis-smooth');

    const raf = (time) => {
      lenis.raf(time);
      requestAnimationFrame(raf);
    };
    requestAnimationFrame(raf);
  }

  const headerRoot = document.getElementById('site-header-root');
  const mainOutlet = document.getElementById('main-content');
  const footerRoot = document.getElementById('site-footer-root');

  const navController = renderHeader(headerRoot);
  renderFooter(footerRoot, { lenis });

  if (mainOutlet) {
    createRouter({ outlet: mainOutlet, navController, lenis });
  }

  runBootIntro();
}

bootstrap();
