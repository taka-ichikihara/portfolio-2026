import React from 'react';
import { isAdminAvailable } from '../lib/content';

interface PrivateRouteProps {
  children: React.ReactNode;
}

/**
 * The admin writes JSON files through the Vite dev server, so it only exists
 * locally. In the deployed static site the admin routes show a notice instead.
 */
const PrivateRoute: React.FC<PrivateRouteProps> = ({ children }) => {
  if (!isAdminAvailable) {
    return (
      <div className="min-h-screen bg-black text-white flex items-center justify-center p-6 text-center">
        <p>O painel administrativo só está disponível rodando o projeto localmente (<code>npm run dev</code>).</p>
      </div>
    );
  }
  return <>{children}</>;
};

export default PrivateRoute;
