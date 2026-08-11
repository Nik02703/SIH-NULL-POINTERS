import React from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Monitor from './pages/Monitor';
import Detections from './pages/Detections';
import Areas from './pages/Areas';
import Analytics from './pages/Analytics';

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Monitor />} />
        <Route path="/detections" element={<Detections />} />
        <Route path="/areas" element={<Areas />} />
        <Route path="/analytics" element={<Analytics />} />
      </Routes>
    </BrowserRouter>
  );
}
