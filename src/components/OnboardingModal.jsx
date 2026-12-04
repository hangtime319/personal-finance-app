import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';

export const ONBOARDING_REOPEN_EVENT = 'economizae:reopen-onboarding';

export const getOnboardingStorageKey = (userId) => `economizae_onboarding_seen_${userId}`;

export const reopenOnboarding = () => {
  window.dispatchEvent(new CustomEvent(ONBOARDING_REOPEN_EVENT));
};

const ONBOARDING_STEPS = [
  {
    id: 'welcome',
    badge: 'Visão Geral',
    title: 'Bem-vindo ao Economizaê!',
    icon: 'waving_hand',
    iconBg: 'bg-emerald-500/15 text-emerald-600 dark:text-primary border-emerald-500/30',
    description:
      'Diferente de outros apps, o Economizaê começa sem categorias fixas para que você crie apenas o que realmente usa no dia a dia.',
    highlights: [
      { icon: 'tune', text: '100% personalizável: crie suas próprias categorias com nome e cor.' },
      { icon: 'touch_app', text: 'Neste guia rápido, vamos mostrar onde clicar em cada aba.' },
    ],
    targetHint: {
      locationLabel: 'Navegação Principal',
      instruction: 'Use o menu fixo na parte inferior da tela para alternar entre Início, Extrato, Relatórios e Perfil.',
      previewTabs: ['Início', 'Extrato', 'Relatórios', 'Perfil'],
      activePreviewIndex: -1,
    },
  },
  {
    id: 'home',
    badge: 'Tela Início',
    title: 'Início: Resumo do Mês',
    icon: 'dashboard',
    iconBg: 'bg-emerald-500/15 text-emerald-600 dark:text-primary border-emerald-500/30',
    route: '/',
    routeLabel: 'Ir para essa aba',
    description:
      'Acompanhe em tempo real seu Saldo Líquido Atual, Entradas do Mês, Saídas do Mês e a Taxa de Economia.',
    highlights: [
      {
        icon: 'warning',
        text: 'Alerta de Economia: quando sua economia cai para 10% ou menos da receita, um aviso é exibido automaticamente.',
      },
      {
        icon: 'donut_large',
        text: 'Gráfico de Despesas por Categoria para visualizar para onde seu dinheiro está indo.',
      },
    ],
    targetHint: {
      locationLabel: 'Onde clicar → Barra inferior: Início',
      instruction: 'Toque no ícone Início (primeiro item à esquerda no menu inferior) para voltar ao painel principal.',
      previewTabs: ['Início', 'Extrato', 'Relatórios', 'Perfil'],
      activePreviewIndex: 0,
    },
  },
  {
    id: 'statement',
    badge: 'Tela Extrato',
    title: 'Extrato: Histórico Completo',
    icon: 'receipt_long',
    iconBg: 'bg-sky-500/15 text-sky-600 dark:text-sky-400 border-sky-500/30',
    route: '/extrato',
    routeLabel: 'Ir para essa aba',
    description:
      'Consulte todo o histórico detalhado de lançamentos e filtre facilmente o que deseja analisar.',
    highlights: [
      { icon: 'calendar_today', text: 'Navegação por mês com as setas (< e >) no topo da tela.' },
      { icon: 'filter_alt', text: 'Filtros rápidos por Entradas, Saídas, Todos e seletor por Categoria.' },
    ],
    targetHint: {
      locationLabel: 'Onde clicar → Barra inferior: Extrato',
      instruction: 'Toque em Extrato (segundo item do menu inferior) para abrir seu histórico e filtros.',
      previewTabs: ['Início', 'Extrato', 'Relatórios', 'Perfil'],
      activePreviewIndex: 1,
    },
  },
  {
    id: 'reports',
    badge: 'Tela Relatórios',
    title: 'Relatórios: Análise por Período',
    icon: 'pie_chart',
    iconBg: 'bg-violet-500/15 text-violet-600 dark:text-violet-400 border-violet-500/30',
    route: '/relatorios',
    routeLabel: 'Ir para essa aba',
    description:
      'Veja a análise consolidada de receitas, despesas e economia líquida na visão Mensal ou Anual.',
    highlights: [
      {
        icon: 'calendar_month',
        text: 'Seletor rápido: clique diretamente sobre a data exibida (ex: Dezembro 2026) para escolher mês e ano em segundos.',
      },
      { icon: 'bar_chart', text: 'Compare a distribuição dos gastos por categoria no período.' },
    ],
    targetHint: {
      locationLabel: 'Onde clicar → Barra inferior: Relatórios',
      instruction: 'Toque em Relatórios (terceiro item do menu inferior) e clique na data no topo para abrir o seletor rápido.',
      previewTabs: ['Início', 'Extrato', 'Relatórios', 'Perfil'],
      activePreviewIndex: 2,
    },
  },
  {
    id: 'profile',
    badge: 'Tela Perfil',
    title: 'Perfil, Conta e Privacidade',
    icon: 'person',
    iconBg: 'bg-amber-500/15 text-amber-600 dark:text-amber-400 border-amber-500/30',
    route: '/perfil',
    routeLabel: 'Ir para essa aba',
    description:
      'Gerencie os dados da sua conta, acompanhe o status de segurança e ajuste suas preferências.',
    highlights: [
      { icon: 'verified_user', text: 'Confira seus dados em "Meus Dados", edite seu nome e veja o status Conta Ativa.' },
      { icon: 'policy', text: 'Acesse "Privacidade e Termos" para consultar as diretrizes da LGPD e reabra este tutorial quando quiser.' },
    ],
    targetHint: {
      locationLabel: 'Onde clicar → Barra inferior: Perfil',
      instruction: 'Toque em Perfil (último item à direita no menu inferior) para acessar dados da conta e LGPD.',
      previewTabs: ['Início', 'Extrato', 'Relatórios', 'Perfil'],
      activePreviewIndex: 3,
    },
  },
  {
    id: 'create-flow',
    badge: 'Primeiros Passos',
    title: 'Crie Categorias e Lançamentos',
    icon: 'add_circle',
    iconBg: 'bg-emerald-500/15 text-emerald-600 dark:text-primary border-emerald-500/30',
    description:
      'Agora que você conhece o app, siga esta ordem simples para começar seu controle financeiro:',
    highlights: [
      {
        icon: 'label',
        text: '1º Crie uma categoria: no Início, role até "Gerenciar Categorias" (ou acesse pelo Perfil) e cadastre o nome e a cor.',
      },
      {
        icon: 'payments',
        text: '2º Registre um lançamento: clique em "Novo Lançamento Manual" (ou no botão "+" flutuante), escolha Despesa ou Receita, digite os dígitos (formatação automática em R$ 0,00) e selecione sua categoria.',
      },
    ],
    actionButtons: [
      { label: 'Ir para Categorias', route: '/categorias', icon: 'label' },
      { label: 'Novo Lançamento', route: '/nova-transacao', icon: 'add_circle' },
    ],
    targetHint: {
      locationLabel: 'Onde clicar → Início: Gerenciar Categorias e Novo Lançamento',
      instruction: 'Primeiro toque em "Gerenciar Categorias" para criar sua categoria; depois toque em "Novo Lançamento Manual".',
      previewButtons: ['Gerenciar Categorias', 'Novo Lançamento Manual'],
    },
  },
];

const PREVIEW_TAB_ICONS = {
  Início: 'dashboard',
  Extrato: 'receipt_long',
  Relatórios: 'pie_chart',
  Perfil: 'person',
};

export default function OnboardingModal({ isOpen, onClose, initialStep = 0 }) {
  const navigate = useNavigate();
  const location = useLocation();
  const [currentStep, setCurrentStep] = useState(initialStep);

  useEffect(() => {
    if (isOpen) {
      setCurrentStep(initialStep);
    }
  }, [isOpen, initialStep]);

  if (!isOpen) return null;

  const step = ONBOARDING_STEPS[currentStep];
  const isFirstStep = currentStep === 0;
  const isLastStep = currentStep === ONBOARDING_STEPS.length - 1;
  const progressPercent = Math.round(((currentStep + 1) / ONBOARDING_STEPS.length) * 100);

  const handleNext = () => {
    if (isLastStep) {
      onClose?.();
    } else {
      setCurrentStep((prev) => Math.min(prev + 1, ONBOARDING_STEPS.length - 1));
    }
  };

  const handlePrev = () => {
    setCurrentStep((prev) => Math.max(prev - 1, 0));
  };

  const handleNavigateToRoute = (route) => {
    if (!route) return;
    navigate(route);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="onboarding-modal-title"
      className="fixed inset-0 z-[60] flex items-center justify-center bg-black/60 backdrop-blur-sm p-4"
    >
      <div className="w-full max-w-md bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-50 rounded-3xl border border-gray-200 dark:border-slate-700 shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        {/* Header com Indicador de Progresso e Botão Pular */}
        <div className="px-5 pt-4 pb-3 border-b border-gray-200 dark:border-slate-700/80 bg-gray-50/70 dark:bg-slate-900/40">
          <div className="flex items-center justify-between gap-2 mb-3">
            <div className="flex items-center gap-2">
              <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-label-sm font-label-sm bg-emerald-500/15 text-emerald-700 dark:bg-primary/15 dark:text-primary border border-emerald-500/25 dark:border-primary/30">
                {step.badge}
              </span>
              <span className="text-label-sm font-label-sm text-gray-500 dark:text-gray-400">
                Passo {currentStep + 1} de {ONBOARDING_STEPS.length}
              </span>
            </div>
            <button
              type="button"
              onClick={() => onClose?.()}
              className="text-label-sm font-label-sm text-gray-500 dark:text-gray-400 hover:text-slate-900 dark:hover:text-white px-2 py-1 rounded-lg hover:bg-gray-200/70 dark:hover:bg-slate-700/70 transition-colors cursor-pointer"
            >
              Pular tutorial
            </button>
          </div>

          {/* Barra de progresso visual */}
          <div className="w-full h-1.5 bg-gray-200 dark:bg-slate-700 rounded-full overflow-hidden">
            <div
              className="h-full bg-emerald-500 dark:bg-primary rounded-full transition-all duration-300"
              style={{ width: `${progressPercent}%` }}
            />
          </div>

          {/* Pontos clicáveis de etapa */}
          <div className="flex items-center justify-between gap-1.5 mt-2.5">
            {ONBOARDING_STEPS.map((item, idx) => {
              const isActive = idx === currentStep;
              const isCompleted = idx < currentStep;
              return (
                <button
                  key={item.id}
                  type="button"
                  aria-label={`Ir para passo ${idx + 1}: ${item.title}`}
                  onClick={() => setCurrentStep(idx)}
                  className={`h-1.5 flex-1 rounded-full transition-all cursor-pointer ${
                    isActive
                      ? 'bg-emerald-600 dark:bg-primary'
                      : isCompleted
                      ? 'bg-emerald-400/70 dark:bg-primary/60'
                      : 'bg-gray-200 dark:bg-slate-700 hover:bg-gray-300 dark:hover:bg-slate-600'
                  }`}
                />
              );
            })}
          </div>
        </div>

        {/* Conteúdo da Etapa */}
        <div className="p-5 overflow-y-auto space-y-4">
          <div className="flex items-start gap-3.5">
            <div
              className={`w-12 h-12 rounded-2xl border flex items-center justify-center shrink-0 ${step.iconBg}`}
            >
              <span className="material-symbols-outlined text-2xl">{step.icon}</span>
            </div>
            <div className="space-y-1">
              <h2
                id="onboarding-modal-title"
                className="text-headline-sm font-headline-sm font-bold text-slate-900 dark:text-white leading-snug"
              >
                {step.title}
              </h2>
              <p className="text-body-sm font-body-sm text-gray-600 dark:text-gray-300 leading-relaxed">
                {step.description}
              </p>
            </div>
          </div>

          {/* Lista de Pontos-Chave */}
          <div className="space-y-2">
            {step.highlights.map((item, idx) => (
              <div
                key={idx}
                className="flex items-start gap-2.5 p-3 rounded-2xl bg-gray-50 dark:bg-slate-900/50 border border-gray-200/80 dark:border-slate-700/70"
              >
                <span className="material-symbols-outlined text-[18px] text-emerald-600 dark:text-primary shrink-0 mt-0.5">
                  {item.icon}
                </span>
                <p className="text-body-sm font-body-sm text-slate-700 dark:text-slate-200 leading-snug">
                  {item.text}
                </p>
              </div>
            ))}
          </div>

          {/* Destaque Visual do Alvo de Clique */}
          {step.targetHint && (
            <div className="rounded-2xl border border-emerald-500/35 dark:border-primary/35 bg-emerald-50/80 dark:bg-emerald-950/25 p-3.5 space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <span className="text-label-sm font-label-sm text-emerald-800 dark:text-primary flex items-center gap-1.5">
                  <span className="material-symbols-outlined text-[16px]">ads_click</span>
                  {step.targetHint.locationLabel}
                </span>
              </div>

              <p className="text-body-sm font-body-sm text-slate-700 dark:text-slate-300 leading-snug">
                {step.targetHint.instruction}
              </p>

              {/* Mini prévia visual destacando a aba na barra inferior */}
              {step.targetHint.previewTabs && (
                <div className="grid grid-cols-4 gap-1.5 pt-1 bg-white dark:bg-slate-900 rounded-xl p-1.5 border border-gray-200 dark:border-slate-700">
                  {step.targetHint.previewTabs.map((tabName, index) => {
                    const isHighlighted = index === step.targetHint.activePreviewIndex;
                    return (
                      <div
                        key={tabName}
                        className={`flex flex-col items-center justify-center py-1.5 px-1 rounded-lg text-[11px] font-semibold transition-all ${
                          isHighlighted
                            ? 'bg-emerald-500/15 dark:bg-primary/20 text-emerald-700 dark:text-primary ring-2 ring-emerald-500 dark:ring-primary'
                            : 'text-gray-400 dark:text-slate-500'
                        }`}
                      >
                        <span className="material-symbols-outlined text-[18px]">
                          {PREVIEW_TAB_ICONS[tabName]}
                        </span>
                        <span className="mt-0.5 truncate">{tabName}</span>
                      </div>
                    );
                  })}
                </div>
              )}

              {/* Mini prévia visual destacando os botões da Etapa 6 */}
              {step.targetHint.previewButtons && (
                <div className="grid grid-cols-2 gap-2 pt-1">
                  {step.targetHint.previewButtons.map((btnLabel, idx) => (
                    <div
                      key={btnLabel}
                      className={`px-2.5 py-2 rounded-xl text-center text-label-sm font-semibold border flex items-center justify-center gap-1.5 ${
                        idx === 0
                          ? 'bg-white dark:bg-slate-800 border-emerald-500/50 dark:border-primary/50 text-slate-800 dark:text-white ring-1 ring-emerald-500/40'
                          : 'bg-emerald-600 dark:bg-primary text-white dark:text-on-primary border-transparent shadow-sm'
                      }`}
                    >
                      <span className="material-symbols-outlined text-[15px]">
                        {idx === 0 ? 'label' : 'add_circle'}
                      </span>
                      <span className="truncate">{btnLabel}</span>
                    </div>
                  ))}
                </div>
              )}

              {/* Atalho opcional "Ir para essa aba" */}
              {step.route && (
                <div className="pt-1 flex justify-end">
                  <button
                    type="button"
                    onClick={() => handleNavigateToRoute(step.route)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-label-sm font-semibold bg-white dark:bg-slate-800 text-emerald-700 dark:text-primary border border-emerald-500/35 dark:border-primary/35 hover:bg-emerald-100/70 dark:hover:bg-slate-700 active:scale-95 transition-all cursor-pointer"
                  >
                    <span className="material-symbols-outlined text-[16px]">open_in_new</span>
                    <span>
                      {location.pathname === step.route ? 'Você está nesta aba' : step.routeLabel}
                    </span>
                  </button>
                </div>
              )}

              {/* Atalhos da Etapa 6 para Categorias e Novo Lançamento */}
              {step.actionButtons && (
                <div className="pt-1 flex flex-wrap items-center justify-end gap-2">
                  {step.actionButtons.map((action) => (
                    <button
                      key={action.route}
                      type="button"
                      onClick={() => handleNavigateToRoute(action.route)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-label-sm font-semibold bg-white dark:bg-slate-800 text-emerald-700 dark:text-primary border border-emerald-500/35 dark:border-primary/35 hover:bg-emerald-100/70 dark:hover:bg-slate-700 active:scale-95 transition-all cursor-pointer"
                    >
                      <span className="material-symbols-outlined text-[16px]">{action.icon}</span>
                      <span>{action.label}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Rodapé de Navegação */}
        <div className="px-5 py-4 border-t border-gray-200 dark:border-slate-700 bg-gray-50/70 dark:bg-slate-900/40 flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={handlePrev}
            disabled={isFirstStep}
            className="h-11 px-4 rounded-xl bg-white dark:bg-slate-700 border border-gray-200 dark:border-slate-600 text-slate-700 dark:text-slate-200 font-label-md text-label-md flex items-center justify-center gap-1.5 hover:bg-gray-100 dark:hover:bg-slate-600 active:scale-95 transition-all cursor-pointer disabled:opacity-40 disabled:pointer-events-none"
          >
            <span className="material-symbols-outlined text-[18px]">arrow_back</span>
            <span>Anterior</span>
          </button>

          <button
            type="button"
            onClick={handleNext}
            className="flex-1 h-11 px-5 rounded-xl bg-emerald-600 dark:bg-primary text-white dark:text-on-primary font-label-md text-label-md font-semibold flex items-center justify-center gap-1.5 shadow-md shadow-emerald-600/20 dark:shadow-primary/20 hover:brightness-105 active:scale-[0.98] transition-all cursor-pointer"
          >
            <span>{isLastStep ? 'Concluir' : 'Próximo'}</span>
            <span className="material-symbols-outlined text-[18px]">
              {isLastStep ? 'check_circle' : 'arrow_forward'}
            </span>
          </button>
        </div>
      </div>
    </div>
  );
}

/**
 * Controlador global do tutorial de primeiro acesso vinculado ao usuário autenticado.
 * Exibe automaticamente apenas uma vez por user.id e escuta eventos de reabertura pelo Perfil.
 */
export function OnboardingController() {
  const { user, loading } = useAuth();
  const location = useLocation();
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    if (loading || !user?.id || location.pathname === '/login') {
      if (!user?.id) {
        setIsOpen(false);
      }
      return;
    }

    const storageKey = getOnboardingStorageKey(user.id);
    const hasSeen = localStorage.getItem(storageKey) === 'true';
    if (!hasSeen) {
      setIsOpen(true);
    }
  }, [user?.id, loading, location.pathname]);

  useEffect(() => {
    const handleReopen = () => {
      if (user?.id) {
        setIsOpen(true);
      }
    };

    window.addEventListener(ONBOARDING_REOPEN_EVENT, handleReopen);
    return () => {
      window.removeEventListener(ONBOARDING_REOPEN_EVENT, handleReopen);
    };
  }, [user?.id]);

  const handleClose = () => {
    if (user?.id) {
      localStorage.setItem(getOnboardingStorageKey(user.id), 'true');
    }
    setIsOpen(false);
  };

  return <OnboardingModal isOpen={isOpen} onClose={handleClose} />;
}
