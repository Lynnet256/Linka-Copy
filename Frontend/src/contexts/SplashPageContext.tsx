import React, { createContext, useContext, useState, useCallback, ReactNode } from 'react';
import { useSplashPage, UseSplashPageOptions } from '../hooks/useSplashPage';

interface SplashPageContextValue extends ReturnType<typeof useSplashPage> {
  show: (options?: UseSplashPageOptions) => void;
  hide: () => void;
  isControlled: boolean;
}

const SplashPageContext = createContext<SplashPageContextValue | undefined>(undefined);

export interface SplashPageProviderProps {
  children: ReactNode;
  defaultOptions?: UseSplashPageOptions;
}

export const SplashPageProvider: React.FC<SplashPageProviderProps> = ({ 
  children, 
  defaultOptions = {} 
}) => {
  const [isControlled, setIsControlled] = useState(false);
  const [customOptions, setCustomOptions] = useState<UseSplashPageOptions>({});
  
  const splashPageState = useSplashPage({
    ...defaultOptions,
    ...customOptions,
  });

  const show = useCallback((options?: UseSplashPageOptions) => {
    if (options) {
      setCustomOptions(options);
    }
    setIsControlled(true);
  }, []);

  const hide = useCallback(() => {
    setIsControlled(false);
    setCustomOptions({});
  }, []);

  const contextValue: SplashPageContextValue = {
    ...splashPageState,
    show,
    hide,
    isControlled,
  };

  return (
    <SplashPageContext.Provider value={contextValue}>
      {children}
    </SplashPageContext.Provider>
  );
};

export const useSplashPageContext = (): SplashPageContextValue => {
  const context = useContext(SplashPageContext);
  if (context === undefined) {
    throw new Error('useSplashPageContext must be used within a SplashPageProvider');
  }
  return context;
};

// Hook for using splash page in controlled mode
export const useControlledSplashPage = (options?: UseSplashPageOptions) => {
  const { show, hide } = useSplashPageContext();
  
  const showSplash = useCallback((customOptions?: UseSplashPageOptions) => {
    show({ ...options, ...customOptions });
  }, [show, options]);

  return {
    show: showSplash,
    hide,
  };
};

// Hook for using splash page in uncontrolled mode
export const useUncontrolledSplashPage = (options?: UseSplashPageOptions) => {
  const splashPageState = useSplashPage(options);
  
  return {
    ...splashPageState,
    show: splashPageState.startLoading,
  };
};