import React from 'react';
import { Link } from 'react-router-dom';
import { Case } from './Case';
import { casePath, deleteCase } from '../lib/content';

interface Props {
  cases: Case[];
  onChanged?: () => void;
}

const CaseList: React.FC<Props> = ({ cases, onChanged }) => {
  const handleDeleteCase = async (caseItem: Case) => {
    if (!confirm(`Excluir o case "${caseItem.title}"?`)) return;
    try {
      await deleteCase(caseItem.id);
      onChanged?.();
    } catch (error: unknown) {
      console.error('Erro ao excluir o case:', error);
      alert(error instanceof Error ? error.message : 'Ocorreu um erro desconhecido ao excluir o case.');
    }
  };

  if (cases.length === 0) {
    return <p className="text-gray-500">Nenhum case cadastrado ainda.</p>;
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
      {cases.map((caseItem) => (
        <div key={caseItem.id} className="bg-white rounded-lg shadow-md p-4">
          <img src={caseItem.image} alt={caseItem.title} className="w-full h-40 object-cover rounded-md mb-2" />
          <h3 className="text-lg font-semibold mb-1 text-gray-900">{caseItem.title}</h3>
          <p className="text-gray-600 text-sm mb-2">Cliente: {caseItem.client}</p>
          {caseItem.likesCount !== undefined && (
            <p className="text-gray-600 text-sm mb-2">Likes: {caseItem.likesCount}</p>
          )}
          <div className="flex justify-end">
            <Link to={casePath(caseItem)} className="bg-gray-500 hover:bg-gray-700 text-white font-bold py-1 px-2 rounded mr-2">
              Ver
            </Link>
            <Link to={`/admin/edit/${caseItem.id}`} className="bg-blue-500 hover:bg-blue-700 text-white font-bold py-1 px-2 rounded mr-2">
              Editar
            </Link>
            <button onClick={() => handleDeleteCase(caseItem)} className="bg-red-500 hover:bg-red-700 text-white font-bold py-1 px-2 rounded">
              Excluir
            </button>
          </div>
        </div>
      ))}
    </div>
  );
};

export default CaseList;
