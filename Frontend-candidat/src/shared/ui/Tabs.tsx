import React from 'react';

interface TabsContextValue {
  value: string;
  onValueChange: (value: string) => void;
}

const TabsContext = React.createContext<TabsContextValue | undefined>(undefined);

interface TabsProps {
  value: string;
  onValueChange: (value: string) => void;
  children: React.ReactNode;
}

export const Tabs: React.FC<TabsProps> = ({ value, onValueChange, children }) => {
  return (
    <TabsContext.Provider value={{ value, onValueChange }}>
      <div className="w-full">
        {children}
      </div>
    </TabsContext.Provider>
  );
};

interface TabsListProps {
  children: React.ReactNode;
  className?: string;
}

export const TabsList = React.forwardRef<HTMLDivElement, TabsListProps>(
  ({ children, className = '' }, ref) => (
    <div
      ref={ref}
      className={`inline-flex rounded-lg bg-white/5 p-1 ${className}`}
      role="tablist"
    >
      {children}
    </div>
  )
);

TabsList.displayName = 'TabsList';

interface TabsTriggerProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  value: string;
}

export const TabsTrigger = React.forwardRef<HTMLButtonElement, TabsTriggerProps>(
  ({ value, className = '', ...props }, ref) => {
    const context = React.useContext(TabsContext);
    
    return (
      <button
        ref={ref}
        className={`px-4 py-2 rounded-md transition-all font-medium focus:outline-none ${className}`}
        onClick={() => context?.onValueChange(value)}
        role="tab"
        {...props}
      />
    );
  }
);

TabsTrigger.displayName = 'TabsTrigger';

interface TabsContentProps extends React.HTMLAttributes<HTMLDivElement> {
  value: string;
}

export const TabsContent = React.forwardRef<HTMLDivElement, TabsContentProps>(
  ({ value, className = '', ...props }, ref) => {
    const context = React.useContext(TabsContext);
    const isActive = value === context?.value;

    return isActive ? (
      <div
        ref={ref}
        className={`mt-4 ${className}`}
        role="tabpanel"
        {...props}
      />
    ) : null;
  }
);

TabsContent.displayName = 'TabsContent';
