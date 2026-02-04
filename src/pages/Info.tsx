import React from 'react';
import PlaceholderTable from "@/components/PlaceholderTable";

const Info: React.FC = () => {
  return (
    <div className="p-4 md:p-8 lg:p-12 space-y-8 min-h-screen bg-background">
      <h1 className="text-3xl font-bold text-indigo-700 dark:text-indigo-300 mb-4">Informazioni sull'Applicazione</h1>
      <p className="text-lg text-gray-600 dark:text-gray-400">Questa è la pagina Info. Qui verranno visualizzate le informazioni generali sul sistema.</p>
      
      <PlaceholderTable 
        title="Tabella di Esempio Vuota"
        headers={["ID", "Nome Parametro", "Valore"]}
        rows={0}
      />
    </div>
  );
};

export default Info;