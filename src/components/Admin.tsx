import React, { useState, useEffect, useCallback } from 'react';
import { Outlet, Link, useLocation } from 'react-router-dom';
import PostList from './PostList';
import CaseList from './CaseList';
import { Case } from './Case';
import { getCases } from '../lib/content';

const Admin: React.FC = () => {
  const location = useLocation();
  const [activeTab, setActiveTab] = useState<'posts' | 'cases'>('cases');
  const [cases, setCases] = useState<Case[]>([]);
  const [loadingCases, setLoadingCases] = useState(true);

  const fetchCases = useCallback(async () => {
    try {
      setCases(await getCases());
    } catch (error) {
      console.error('Erro ao buscar os cases:', error);
    } finally {
      setLoadingCases(false);
    }
  }, []);

  // Reload whenever we come back to /admin after adding/editing.
  useEffect(() => {
    fetchCases();
  }, [fetchCases, location.pathname]);

  return (
    <div className="container mx-auto p-4 m-20">
      <div className="flex justify-between items-center mb-4">
        <div>
          <h1>Área Administrativa</h1>
          <p className="text-sm text-gray-500">
            Local: salva em <code>public/data/*.json</code> e <code>public/images/</code>. Faça o deploy para publicar.
          </p>
        </div>
        <Link to="/" className="bg-gray-500 hover:bg-gray-700 text-white font-bold py-2 px-4 rounded">
          Ver site
        </Link>
      </div>

      {/* Abas de navegação */}
      <div className="mb-4">
        <button
          className={`mr-4 py-2 px-4 rounded ${activeTab === 'posts' ? 'bg-blue-500 text-white' : 'bg-gray-200 text-gray-700'}`}
          onClick={() => setActiveTab('posts')}
        >
          Gerenciar Posts
        </button>
        <button
          className={`py-2 px-4 rounded ${activeTab === 'cases' ? 'bg-blue-500 text-white' : 'bg-gray-200 text-gray-700'}`}
          onClick={() => setActiveTab('cases')}
        >
          Gerenciar Cases
        </button>
      </div>

      {/* Conteúdo das abas */}
      {activeTab === 'posts' && (
        <div>
          <Link to="/admin/add-post" className="bg-green-500 hover:bg-green-700 text-white font-bold py-2 px-4 rounded mb-4 inline-block">
            Adicionar Post
          </Link>
          <PostList /> {/* Exibe a lista de posts */}
        </div>
      )}

      {activeTab === 'cases' && (
        <div>
           <Link to="/admin/add" className="bg-green-500 hover:bg-green-700 text-white font-bold py-2 px-4 rounded mb-4 inline-block">
            Adicionar Case
          </Link>
          {loadingCases ? (
            <p>Carregando cases...</p>
          ) : (
            <CaseList cases={cases} onChanged={fetchCases} />
          )}
        </div>
      )}

      <Outlet />
    </div>
  );
};

export default Admin;
