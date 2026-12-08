import React, { useState, useEffect, useCallback } from 'react';
import { Link, useLocation, useOutlet } from 'react-router-dom';
import PostList from './PostList';
import CaseList from './CaseList';
import { Case } from './Case';
import { getCases } from '../lib/content';

const Admin: React.FC = () => {
  const location = useLocation();
  const outlet = useOutlet(); // add/edit form, when a child route is open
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

  // Forms open at the top of the page; returning keeps the tab you came from.
  useEffect(() => {
    window.scrollTo(0, 0);
    if (/\/admin\/(add-post|edit-post)/.test(location.pathname)) setActiveTab('posts');
    else if (/\/admin\/(add|edit)(\/|$)/.test(location.pathname)) setActiveTab('cases');
  }, [location.pathname]);

  const header = (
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
  );

  // With a form open, show only the form instead of rendering it below the whole list.
  if (outlet) {
    return (
      <div className="container mx-auto p-4 m-20">
        {header}
        <Link to="/admin" className="inline-block mb-4 bg-gray-200 hover:bg-gray-300 text-gray-800 py-2 px-4 rounded">
          ← Voltar para a lista
        </Link>
        <div className="bg-white rounded-lg p-4">{outlet}</div>
      </div>
    );
  }

  return (
    <div className="container mx-auto p-4 m-20">
      {header}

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


    </div>
  );
};

export default Admin;
