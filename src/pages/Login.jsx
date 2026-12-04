import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { supabase } from '../services/supabaseClient';
import PrivacyModal from '../components/PrivacyModal';

export default function Login() {
  const navigate = useNavigate();
  const { login, register } = useAuth();

  const [isLogin, setIsLogin] = useState(true);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberDevice, setRememberDevice] = useState(false);

  const [error, setError] = useState(null);
  const [successMessage, setSuccessMessage] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  // Estados dos Modais UX
  const [isConfirmModalOpen, setIsConfirmModalOpen] = useState(false);
  const [isForgotModalOpen, setIsForgotModalOpen] = useState(false);
  const [isPrivacyOpen, setIsPrivacyOpen] = useState(false);
  const [forgotEmail, setForgotEmail] = useState('');
  const [forgotMessage, setForgotMessage] = useState('');
  const [forgotIsError, setForgotIsError] = useState(false);
  const [isResetting, setIsResetting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setSuccessMessage(null);
    setSubmitting(true);

    try {
      if (isLogin) {
        await login(email, password);
        navigate('/');
      } else {
        const trimmedName = name.trim();
        const { data, error: signUpError } = await supabase.auth.signUp({
          email,
          password,
          options: {
            data: { display_name: trimmedName, full_name: trimmedName },
          },
        });

        if (signUpError) {
          let msg = signUpError.message;
          if (msg.includes('User already registered')) {
            msg = 'Este e-mail já está cadastrado em outra conta. Tente fazer login.';
          } else if (msg.includes('Password should be at least')) {
            msg = 'A senha deve conter pelo menos 6 caracteres.';
          }
          setError(msg);
          return;
        }

        // O pulo do gato: verifica se o e-mail já existia e foi bloqueado silenciosamente (Email Enumeration Protection)
        if (data?.user && data.user.identities && data.user.identities.length === 0) {
          setError('Este e-mail já está cadastrado em outra conta. Tente fazer login.');
          return;
        }

        // Se passou por tudo, é um usuário novo de verdade
        setIsConfirmModalOpen(true);
      }
    } catch (err) {
      console.error('[Login Error]:', err);
      let msg = err?.message || 'Erro ao processar autenticação.';
      
      // Tradução amigável das mensagens do Supabase
      if (msg.includes('Invalid login credentials')) {
        msg = 'E-mail ou senha incorretos.';
      } else if (msg.includes('User already registered')) {
        msg = 'Este e-mail já está cadastrado.';
      } else if (msg.includes('Password should be at least')) {
        msg = 'A senha deve conter pelo menos 6 caracteres.';
      }
      setError(msg);
    } finally {
      setSubmitting(false);
    }
  };

  const handleResetPassword = async (e) => {
    if (e) e.preventDefault();
    if (!forgotEmail || !forgotEmail.trim()) {
      setForgotMessage('Por favor, informe seu e-mail.');
      setForgotIsError(true);
      return;
    }

    try {
      setIsResetting(true);
      setForgotMessage('');
      setForgotIsError(false);
      const { error: resetErr } = await supabase.auth.resetPasswordForEmail(forgotEmail.trim());
      if (resetErr) throw resetErr;
      setForgotMessage('Link de recuperação enviado! Verifique seu e-mail.');
      setForgotIsError(false);
    } catch (err) {
      console.error('[ResetPassword Error]:', err);
      let msg = err?.message || 'Erro ao enviar e-mail de recuperação.';
      if (msg.includes('Unable to validate email address')) {
        msg = 'Endereço de e-mail inválido.';
      }
      setForgotMessage(msg);
      setForgotIsError(true);
    } finally {
      setIsResetting(false);
    }
  };

  return (
    <div className="bg-background text-on-background min-h-screen flex flex-col justify-between items-center selection:bg-primary-container selection:text-on-primary-container relative overflow-x-hidden antialiased">
      {/* Fundo com iluminação atmosférica sutil */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden z-0">
        <div className="absolute -top-40 left-1/2 -translate-x-1/2 w-[34rem] h-[34rem] bg-primary-container/10 blur-[130px] rounded-full"></div>
        <div className="absolute top-1/2 -left-36 w-72 h-72 bg-surface-container-high/40 blur-[100px] rounded-full"></div>
      </div>

      {/* Container Mobile Shell */}
      <main className="relative z-10 w-full max-w-md mx-auto px-margin-mobile pt-6 pb-8 flex flex-col flex-1 justify-between">
        
        {/* Header / Branding & Segurança */}
        <header className="w-full flex flex-col items-center text-center">
          {/* Selo de Criptografia Bancária */}
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-surface-container-low border border-outline-variant/40 shadow-sm mb-6">
            <span className="material-symbols-outlined text-primary text-sm" style={{ fontVariationSettings: "'FILL' 1", fontSize: '14px' }}>lock</span>
            <span className="font-label-sm text-label-sm text-on-surface-variant">Criptografia bancária de ponta a ponta 256-bit</span>
          </div>

          {/* Logotipo FinanOS / Bolso */}
          <div className="relative flex items-center justify-center w-16 h-16 rounded-2xl bg-surface-container border border-outline-variant/40 shadow-lg shadow-surface-container-lowest/50 mb-4 group">
            <div className="absolute inset-0 bg-primary/10 rounded-2xl blur-sm transition-all duration-300"></div>
            <div className="relative flex items-center justify-center w-12 h-12 rounded-xl bg-surface-container-high border border-outline-variant/30 text-primary">
              <span className="material-symbols-outlined text-2xl" style={{ fontVariationSettings: "'FILL' 1" }}>account_balance_wallet</span>
            </div>
            <div className="absolute -bottom-1 -right-1 w-5 h-5 rounded-full bg-primary-container text-on-primary-container flex items-center justify-center shadow-md">
              <span className="material-symbols-outlined text-xs">trending_up</span>
            </div>
          </div>

          {/* Título & Subtítulo */}
          <h1 className="font-headline-lg-mobile text-headline-lg-mobile text-on-surface tracking-tight">Bolso</h1>
          <p className="font-headline-sm text-headline-sm text-on-surface mt-1">Retome o controle do seu dinheiro</p>
          <p className="font-body-sm text-body-sm text-on-surface-variant mt-1.5 max-w-xs">
            Gerencie seus gastos, investimentos e metas em um só lugar com total segurança
          </p>
        </header>

        {/* Formulário & Segmented Control */}
        <div className="w-full mt-6 flex flex-col">
          {/* Feedback de Erro ou Sucesso */}
          {error && (
            <div className="mb-4 p-3 rounded-xl bg-error-container/40 border border-error/40 text-error text-body-sm font-label-sm text-center flex items-center justify-center gap-2">
              <span className="material-symbols-outlined text-lg">error</span>
              <span>{error}</span>
            </div>
          )}

          {successMessage && (
            <div className="mb-4 p-3 rounded-xl bg-primary-container/20 border border-primary/40 text-primary text-body-sm font-label-sm text-center flex items-center justify-center gap-2">
              <span className="material-symbols-outlined text-lg">check_circle</span>
              <span>{successMessage}</span>
            </div>
          )}

          {/* Seletor de Ação (Entrar / Criar Conta) */}
          <div className="grid grid-cols-2 p-1 rounded-xl bg-surface-container-low border border-outline-variant/30 mb-6">
            <button 
              onClick={() => { setIsLogin(true); setError(null); }}
              className={`py-2.5 px-4 rounded-lg font-label-md text-label-md transition-all duration-200 ${
                isLogin 
                  ? 'text-on-surface bg-surface-container-high shadow-sm border border-outline-variant/20 font-bold' 
                  : 'text-on-surface-variant hover:text-on-surface'
              }`}
              type="button"
            >
              Entrar
            </button>
            <button 
              onClick={() => { setIsLogin(false); setError(null); }}
              className={`py-2.5 px-4 rounded-lg font-label-md text-label-md transition-all duration-200 ${
                !isLogin 
                  ? 'text-on-surface bg-surface-container-high shadow-sm border border-outline-variant/20 font-bold' 
                  : 'text-on-surface-variant hover:text-on-surface'
              }`}
              type="button"
            >
              Criar Conta
            </button>
          </div>

          {/* Formulário de Autenticação */}
          <form className="space-y-4" onSubmit={handleSubmit}>
            {/* Campo Nome (Exibido apenas no Cadastro) */}
            {!isLogin && (
              <div className="space-y-1.5 animate-in fade-in duration-200">
                <label className="block font-label-md text-label-md text-on-surface" htmlFor="user-name">Nome completo</label>
                <div className="relative flex items-center">
                  <span className="material-symbols-outlined absolute left-3.5 text-on-surface-variant">person</span>
                  <input 
                    id="user-name"
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Como prefere ser chamado?"
                    className="w-full h-14 pl-11 pr-4 bg-surface-container-low border border-outline-variant/50 rounded-xl font-body-md text-body-md text-on-surface placeholder:text-outline focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all duration-150 outline-none"
                    required={!isLogin}
                  />
                </div>
              </div>
            )}

            {/* Campo E-mail */}
            <div className="space-y-1.5">
              <label className="block font-label-md text-label-md text-on-surface" htmlFor="email">E-mail</label>
              <div className="relative flex items-center">
                <span className="material-symbols-outlined absolute left-3.5 text-on-surface-variant">mail</span>
                <input 
                  id="email"
                  type="email"
                  inputMode="email"
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="seu.email@exemplo.com"
                  className="w-full h-14 pl-11 pr-4 bg-surface-container-low border border-outline-variant/50 rounded-xl font-body-md text-body-md text-on-surface placeholder:text-outline focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all duration-150 outline-none"
                  required
                />
              </div>
            </div>

            {/* Campo Senha */}
            <div className="space-y-1.5">
              <label className="block font-label-md text-label-md text-on-surface" htmlFor="password">Senha</label>
              <div className="relative flex items-center">
                <span className="material-symbols-outlined absolute left-3.5 text-on-surface-variant">lock</span>
                <input 
                  id="password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete={isLogin ? "current-password" : "new-password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Digite sua senha de acesso"
                  className="w-full h-14 pl-11 pr-12 bg-surface-container-low border border-outline-variant/50 rounded-xl font-body-md text-body-md text-on-surface placeholder:text-outline focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all duration-150 outline-none"
                  required
                />
                <button 
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label="Alternar visibilidade da senha"
                  className="absolute right-3.5 flex items-center justify-center w-8 h-8 rounded-lg text-on-surface-variant hover:text-on-surface focus:outline-none transition-colors"
                >
                  <span className="material-symbols-outlined text-xl">
                    {showPassword ? 'visibility_off' : 'visibility'}
                  </span>
                </button>
              </div>
            </div>

            {/* Lembrar & Esqueceu Senha */}
            {isLogin && (
              <div className="flex items-center justify-between pt-1">
                <label className="flex items-center gap-2 cursor-pointer select-none">
                  <input 
                    type="checkbox"
                    checked={rememberDevice}
                    onChange={(e) => setRememberDevice(e.target.checked)}
                    className="w-4 h-4 rounded bg-surface-container-low border-outline-variant/60 text-primary-container focus:ring-primary/30 focus:ring-offset-0 focus:ring-2"
                  />
                  <span className="font-body-sm text-body-sm text-on-surface-variant">Lembrar deste dispositivo</span>
                </label>
                <button 
                  type="button"
                  onClick={() => {
                    setIsForgotModalOpen(true);
                    setForgotEmail(email);
                    setForgotMessage('');
                    setForgotIsError(false);
                  }} 
                  className="text-sm text-primary hover:underline cursor-pointer"
                >
                  Esqueci minha senha
                </button>
              </div>
            )}

            {/* Botão Primário (CTA) */}
            <div className="pt-2">
              <button 
                type="submit"
                disabled={submitting}
                className="w-full h-[52px] rounded-2xl bg-primary-container hover:bg-primary-fixed text-on-primary-container font-headline-sm text-headline-sm flex items-center justify-center gap-2 shadow-lg shadow-primary-container/20 active:scale-[0.98] transition-all duration-150 cursor-pointer disabled:opacity-50"
              >
                {submitting ? (
                  <>
                    <span className="material-symbols-outlined text-xl animate-spin">progress_activity</span>
                    <span>Processando...</span>
                  </>
                ) : (
                  <>
                    <span>{isLogin ? 'Entrar na Conta' : 'Criar Minha Conta Gratuita'}</span>
                    <span className="material-symbols-outlined text-xl">arrow_forward</span>
                  </>
                )}
              </button>
            </div>
          </form>
        </div>

        {/* Rodapé de Termos */}
        <footer className="w-full pt-8 flex flex-col items-center text-center space-y-3">
          <p className="font-body-sm text-body-sm text-on-surface-variant max-w-xs leading-relaxed">
            Ao continuar, você concorda com nossos{' '}
            <button
              type="button"
              onClick={() => setIsPrivacyOpen(true)}
              className="text-primary cursor-pointer hover:underline inline-block font-medium"
            >
              Termos de Uso
            </button>{' '}
            e{' '}
            <button
              type="button"
              onClick={() => setIsPrivacyOpen(true)}
              className="text-primary cursor-pointer hover:underline inline-block font-medium"
            >
              Política de Privacidade
            </button>{' '}
            conforme as diretrizes da LGPD.
          </p>
        </footer>
      </main>

      {/* Passo 1: Modal de Aviso de E-mail de Confirmação */}
      {isConfirmModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-in fade-in duration-200">
          <div className="bg-white dark:bg-slate-800 shadow-xl rounded-2xl p-6 w-full max-w-sm text-center border border-gray-200 dark:border-slate-700 flex flex-col items-center gap-4">
            <div className="w-14 h-14 rounded-full bg-emerald-500/20 text-emerald-500 flex items-center justify-center border border-emerald-500/30">
              <span className="material-symbols-outlined text-3xl">mark_email_unread</span>
            </div>
            <div>
              <h3 className="text-headline-sm font-headline-sm font-bold text-slate-800 dark:text-white mb-2">
                Verifique seu e-mail
              </h3>
              <p className="text-body-sm font-body-sm text-gray-600 dark:text-gray-300 leading-relaxed">
                Criamos sua conta! Enviamos um link de confirmação para o seu e-mail. Acesse sua caixa de entrada (ou pasta de spam) para ativar seu acesso.
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                setIsConfirmModalOpen(false);
                setIsLogin(true);
                navigate('/login');
              }}
              className="w-full h-12 rounded-xl bg-primary text-on-primary font-label-lg font-bold hover:brightness-105 active:scale-[0.98] transition-all shadow-md cursor-pointer mt-2"
            >
              Ir para o Login
            </button>
          </div>
        </div>
      )}

      {/* Passo 2: Modal de Recuperação de Senha */}
      {isForgotModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-in fade-in duration-200">
          <div className="bg-white dark:bg-slate-800 shadow-xl rounded-2xl p-6 w-full max-w-sm border border-gray-200 dark:border-slate-700 flex flex-col gap-4 text-slate-900 dark:text-white">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-primary/20 text-primary flex items-center justify-center shrink-0 border border-primary/30">
                <span className="material-symbols-outlined text-xl">lock_reset</span>
              </div>
              <h3 className="text-headline-sm font-headline-sm font-bold text-slate-800 dark:text-white">
                Recuperar Senha
              </h3>
            </div>

            <p className="text-body-sm font-body-sm text-gray-600 dark:text-gray-300 leading-relaxed">
              Informe seu e-mail cadastrado e enviaremos as instruções para você redefinir sua senha.
            </p>

            <form onSubmit={handleResetPassword} className="space-y-3">
              <div>
                <label className="block text-xs font-semibold text-gray-600 dark:text-gray-300 mb-1" htmlFor="forgot-email">
                  E-mail cadastrado
                </label>
                <input
                  id="forgot-email"
                  type="email"
                  value={forgotEmail}
                  onChange={(e) => setForgotEmail(e.target.value)}
                  placeholder="seu.email@exemplo.com"
                  className="w-full h-12 px-4 bg-gray-50 dark:bg-slate-700 border border-gray-300 dark:border-transparent text-slate-900 dark:text-white placeholder-gray-400 dark:placeholder-gray-500 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary text-body-md transition-all"
                  required
                />
              </div>

              {forgotMessage && (
                <p className={`text-sm font-medium ${forgotIsError ? 'text-rose-500' : 'text-emerald-600 dark:text-emerald-400'}`}>
                  {forgotMessage}
                </p>
              )}

              <div className="grid grid-cols-2 gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setIsForgotModalOpen(false)}
                  className="h-11 rounded-xl bg-gray-100 dark:bg-slate-700 hover:bg-gray-200 dark:hover:bg-slate-600 text-slate-700 dark:text-slate-200 font-label-md font-semibold transition-all cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={isResetting}
                  className="h-11 rounded-xl bg-primary text-on-primary font-label-md font-semibold hover:brightness-105 active:scale-[0.98] transition-all shadow-md cursor-pointer disabled:opacity-50 flex items-center justify-center gap-1.5"
                >
                  {isResetting ? (
                    <>
                      <span className="material-symbols-outlined text-sm animate-spin">progress_activity</span>
                      <span>Enviando...</span>
                    </>
                  ) : (
                    <span>Enviar Link</span>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal de Privacidade (LGPD) */}
      <PrivacyModal
        isOpen={isPrivacyOpen}
        onClose={() => setIsPrivacyOpen(false)}
      />
    </div>
  );
}
