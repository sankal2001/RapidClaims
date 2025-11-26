import React from 'react';
type MainLayoutProps = {
  children: React.ReactNode;
};

const MainLayout: React.FC<MainLayoutProps> = ({ children }) => {
  return (
    <div>
      <main className="flex-1 p-4">
        {children}
      </main>
    </div>
  );
};

export default MainLayout;