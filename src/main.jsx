import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App.jsx'
import { TournamentProvider } from './context/TournamentContext.jsx'
import './styles/index.css'

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <TournamentProvider>
      <App />
    </TournamentProvider>
  </React.StrictMode>,
)
