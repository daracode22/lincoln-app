
// Fix: Use namespace imports and cast ReactDOM for compatibility with the environment.
import * as React from 'react';
import * as ReactDOM from 'react-dom/client';
import App from './App';

const rootElement = document.getElementById('root');
if (!rootElement) {
  throw new Error("Could not find root element to mount to");
}

// Fix: Access createRoot via type casting to ensure it's found.
const root = (ReactDOM as any).createRoot(rootElement);
root.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
