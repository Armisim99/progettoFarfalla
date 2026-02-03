import React from 'react';

const MissingPatchList: React.FC = () => {
  return (
    <div className="p-8">
      <h1 className="text-3xl font-bold text-indigo-700 dark:text-indigo-300 mb-4">Lista Patch Mancanti</h1>
      <p className="text-lg text-gray-600 dark:text-gray-400">Questa pagina mostrerà l'elenco delle patch mancanti.</p>
    </div>
  );
};

export default MissingPatchList;