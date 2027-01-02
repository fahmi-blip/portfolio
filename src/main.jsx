import { createRoot } from 'react-dom/client'
import App from './App'
import { PreferencesProvider } from './Preferences'
import './styles.css'
import './themes.css'

createRoot(document.getElementById('root')).render(<PreferencesProvider><App /></PreferencesProvider>)
