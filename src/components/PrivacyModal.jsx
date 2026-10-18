import React from 'react';

export default function PrivacyModal({ isOpen, onClose }) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-in fade-in duration-200">
      <div className="bg-white dark:bg-slate-800 text-slate-900 dark:text-gray-200 shadow-2xl rounded-2xl border border-gray-200 dark:border-slate-700 w-full max-w-2xl max-h-[80vh] flex flex-col overflow-hidden">
        {/* Header do Modal */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200 dark:border-slate-700">
          <div className="flex items-center gap-2.5">
            <span className="material-symbols-outlined text-primary text-2xl" style={{ fontVariationSettings: "'FILL' 1" }}>
              policy
            </span>
            <h2 className="text-headline-sm font-headline-sm font-bold text-slate-900 dark:text-white">
              Política de Privacidade e LGPD
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar modal"
            className="w-9 h-9 rounded-xl flex items-center justify-center text-gray-500 hover:text-slate-900 dark:text-gray-400 dark:hover:text-white hover:bg-gray-100 dark:hover:bg-slate-700 transition-colors cursor-pointer"
          >
            <span className="material-symbols-outlined text-xl">close</span>
          </button>
        </div>

        {/* Conteúdo com Scroll Interno */}
        <div className="p-6 overflow-y-auto space-y-5 text-body-md font-body-md leading-relaxed text-slate-700 dark:text-gray-300">
          <div>
            <h3 className="font-bold text-slate-900 dark:text-white text-base mb-1">
              1. Coleta de Dados
            </h3>
            <p>
              Coletamos apenas e-mail, senha (criptografada) e os dados financeiros inseridos manualmente pelo usuário.
            </p>
          </div>

          <div>
            <h3 className="font-bold text-slate-900 dark:text-white text-base mb-1">
              2. Uso dos Dados
            </h3>
            <p>
              Os dados são utilizados exclusivamente para o funcionamento do aplicativo de controle financeiro pessoal. Não vendemos ou compartilhamos seus dados com terceiros.
            </p>
          </div>

          <div>
            <h3 className="font-bold text-slate-900 dark:text-white text-base mb-1">
              3. Armazenamento e Segurança
            </h3>
            <p>
              Seus dados são armazenados de forma segura em servidores em nuvem (Supabase), com isolamento de dados (Row Level Security) garantindo que apenas você tenha acesso às suas informações.
            </p>
          </div>

          <div>
            <h3 className="font-bold text-slate-900 dark:text-white text-base mb-1">
              4. Direitos do Titular (LGPD)
            </h3>
            <p>
              Você tem o direito de acessar, corrigir, exportar ou excluir totalmente a sua conta e seus dados a qualquer momento através das configurações do aplicativo.
            </p>
          </div>

          <div>
            <h3 className="font-bold text-slate-900 dark:text-white text-base mb-1">
              5. Cookies e Rastreamento
            </h3>
            <p>
              Utilizamos apenas cookies essenciais para manter a sua sessão de autenticação ativa.
            </p>
          </div>
        </div>

        {/* Rodapé com Botão Fechar */}
        <div className="px-6 py-4 border-t border-gray-200 dark:border-slate-700 flex justify-end bg-gray-50 dark:bg-slate-800/80">
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2.5 rounded-xl bg-primary text-on-primary font-label-md font-semibold hover:brightness-105 active:scale-[0.98] transition-all shadow-md cursor-pointer"
          >
            Fechar
          </button>
        </div>
      </div>
    </div>
  );
}
