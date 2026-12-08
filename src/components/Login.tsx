import React from 'react';
import { Navigate } from 'react-router-dom';
import { isAdminAvailable } from '../lib/content';

/** No auth anymore: locally the admin is open, online it does not exist. */
const Login: React.FC = () => {
  if (isAdminAvailable) {
    return <Navigate to="/admin" replace />;
  }
  return (
    <div className="min-h-screen bg-black text-white flex items-center justify-center p-6 text-center">
      <p>O painel administrativo só está disponível rodando o projeto localmente.</p>
    </div>
  );
};

export default Login;
