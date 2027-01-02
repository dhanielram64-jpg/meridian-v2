import './styles/fonts.css';
import './styles/base.css';
import './styles/views.css';
import './styles/motion.css';
import './styles/showcase.css';
import './styles/film.css';
import './styles/studio.css';
import './styles/atelier.css';
import './styles/callouts.css';
import './styles/pack.css';
import './styles/maison.css';
import './styles/boot.css';
import './styles/states.css';

// §36 offline film capture (?capture=film) is its own entry, imported on demand so the runtime
// bundle never carries the capture module. tools/film/render.mjs drives it in CI.
if (/[?&]capture=film\b/.test(location.search)) {
  import('./gl/filmCapture.js').then((m) => m.start());
} else if (/[?&]capture=suit\b/.test(location.search)) {
  import('./gl/scene/suit.js').then((m) => m.start());
} else {
  import('./app.js');
}
