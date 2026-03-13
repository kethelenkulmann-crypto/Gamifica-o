import * as React from 'react';
import { Component, ErrorInfo, ReactNode } from 'react';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  error: Error | null;
}

export default class ErrorBoundary extends (Component as any) {
  constructor(props: any) {
    super(props);
    this.state = {
      hasError: false,
      error: null
    };
  }

  public static getDerivedStateFromError(error: Error) {
    return { hasError: true, error };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('Uncaught error:', error, errorInfo);
  }

  public render() {
    const state = (this as any).state;
    if (state.hasError) {
      let errorMessage = 'Ocorreu um erro inesperado.';
      
      try {
        // Check if it's a Firestore error JSON
        const firestoreError = JSON.parse(state.error?.message || '');
        if (firestoreError.error && firestoreError.operationType) {
          errorMessage = `Erro de permissão no banco de dados (${firestoreError.operationType}). Por favor, verifique se você tem as permissões necessárias.`;
        }
      } catch (e) {
        // Not a JSON error, use default or specific message
        if (state.error?.message.includes('Quota exceeded')) {
          errorMessage = 'Limite de uso do banco de dados atingido. O limite será resetado amanhã.';
        }
      }

      return (
        <div className="min-h-screen bg-[#0F172A] flex items-center justify-center p-6 text-center">
          <div className="glass-card p-8 max-w-md">
            <div className="w-16 h-16 bg-red-500/20 rounded-full flex items-center justify-center mx-auto mb-6">
              <span className="text-3xl">⚠️</span>
            </div>
            <h1 className="text-2xl font-display font-bold text-white mb-4">Ops! Algo deu errado</h1>
            <p className="text-slate-400 mb-8">{errorMessage}</p>
            <button 
              onClick={() => window.location.reload()}
              className="w-full py-3 bg-primary text-slate-900 font-bold rounded-xl hover:bg-primary/90 transition-colors"
            >
              Recarregar Página
            </button>
          </div>
        </div>
      );
    }

    return (this as any).props.children;
  }
}
