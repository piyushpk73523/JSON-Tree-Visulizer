import React from 'react'
import { createRoot } from 'react-dom/client'
import JsonTreeVisualizer from './components/JsonTreeVisualizer.jsx'
import './styles/TreeVisualizer.css'

createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <JsonTreeVisualizer />
  </React.StrictMode>
)
