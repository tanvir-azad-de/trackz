import { render } from 'preact'
import './styles/globals.css'
import { App } from './app.tsx'
import { seedDevDataIfEmpty } from './dev/seed'
import { installKeyboardScrollGuard } from './app/keyboardScroll'

seedDevDataIfEmpty()
installKeyboardScrollGuard()
// iOS Safari only applies :active (the press-opacity rule in globals.css)
// when a touchstart listener exists; an empty passive one is enough.
document.addEventListener('touchstart', () => {}, { passive: true })
render(<App />, document.getElementById('app')!)
