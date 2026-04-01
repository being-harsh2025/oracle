import React, { createContext, useContext, useState, ReactNode } from 'react';

interface DataState {
  resumeData: any;
  githubData: any;
  careerPathData: any;
  skillGapData: any;
  marketData: any;
  dashboardData: any;
}

interface DataContextType {
  data: DataState;
  updateData: (key: keyof DataState, value: any) => void;
}

const DataContext = createContext<DataContextType | undefined>(undefined);

export function DataProvider({ children }: { children: ReactNode }) {
  const [data, setData] = useState<DataState>({
    resumeData: null,
    githubData: null,
    careerPathData: null,
    skillGapData: null,
    marketData: null,
    dashboardData: null,
  });

  const updateData = (key: keyof DataState, value: any) => {
    setData((prev) => ({ ...prev, [key]: value }));
  };

  return (
    <DataContext.Provider value={{ data, updateData }}>
      {children}
    </DataContext.Provider>
  );
}

export function useData() {
  const context = useContext(DataContext);
  if (context === undefined) {
    throw new Error('useData must be used within a DataProvider');
  }
  return context;
}
