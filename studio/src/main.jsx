import React from 'react';
import { createRoot } from 'react-dom/client';
import './fonts.js';
import './styles.css';
import { loadFonts } from './core/text.js';
import App from './App.jsx';

/* Measure type only once the brand fonts are in */
loadFonts().finally(() => {
  createRoot(document.getElementById('root')).render(<App />);
});
