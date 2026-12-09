import React, { useEffect, useState } from 'react';
import { ArrowRight, Check, ListChecks, LockKeyhole } from 'lucide-react';

export default function LoginScreen({ onAuthenticate, onDemo, initialError = '' }) {
  const [mode, setMode] = useState('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState(initialError);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    setError(initialError);
  }, [initialError]);

  async function handleSubmit(event) {
    event.preventDefault();
    setError('');

    if (!email.trim()) {
      setError('Informe seu e-mail.');
      return;
    }

    if (password.length < 12) {
      setError('A senha deve ter pelo menos 12 caracteres.');
      return;
    }

    try {
      setSubmitting(true);
      await onAuthenticate(mode, { email, password });
    } catch (authError) {
      setError(authError.message);
    } finally {
      setSubmitting(false);
    }
  }

  function switchMode(nextMode) {
    setMode(nextMode);
    setError('');
  }

  return (
    <main className="auth-shell">
      <section className="auth-layout" aria-label="Acesso ao TaskTrack">
        <aside className="auth-intro">
          <div className="auth-brand">
            <span className="auth-brand-mark"><ListChecks size={23} /></span>
            <span>TaskTrack</span>
          </div>
          <div className="auth-intro-copy">
            <span className="eyebrow">Organização com clareza</span>
            <h1>Seu próximo passo começa aqui.</h1>
            <p>Reúna suas tarefas, defina prioridades e acompanhe o que já avançou.</p>
          </div>
          <div className="auth-preview" aria-label="Resumo de exemplo">
            <div className="auth-preview-heading">
              <span>Seu dia, em foco</span>
              <span className="auth-preview-count">03 tarefas</span>
            </div>
            <div className="auth-preview-task">
              <span className="auth-preview-check"><Check size={14} /></span>
              <span>Planejar a semana</span>
              <span className="auth-preview-dot urgent" />
            </div>
            <div className="auth-preview-task">
              <span className="auth-preview-check done"><Check size={14} /></span>
              <span>Revisar prioridades</span>
              <span className="auth-preview-dot" />
            </div>
          </div>
          <span className="auth-intro-footer">
            <LockKeyhole size={15} aria-hidden="true" />
            Suas tarefas ficam vinculadas à sua conta.
          </span>
        </aside>

        <div className="auth-panel">
          <div className="auth-panel-heading">
            <span className="eyebrow">{mode === 'login' ? 'Bem-vindo de volta' : 'Comece agora'}</span>
            <h2>{mode === 'login' ? 'Entrar na sua conta' : 'Criar sua conta'}</h2>
            <p>
              {mode === 'login'
                ? 'Acesse suas tarefas com segurança.'
                : 'Use um e-mail válido e crie uma senha forte.'}
            </p>
          </div>

          <form className="auth-form" onSubmit={handleSubmit}>
            <div className="field-group">
              <label htmlFor="auth-email">E-mail</label>
              <input
                autoComplete="email"
                id="auth-email"
                maxLength={254}
                onChange={(event) => setEmail(event.target.value)}
                placeholder="voce@exemplo.com"
                required
                type="email"
                value={email}
              />
            </div>
            <div className="field-group">
              <div className="auth-password-label">
                <label htmlFor="auth-password">Senha</label>
                {mode === 'register' && <span>Mínimo de 12 caracteres</span>}
              </div>
              <input
                autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
                id="auth-password"
                maxLength={72}
                onChange={(event) => setPassword(event.target.value)}
                placeholder="Digite sua senha"
                required
                type="password"
                value={password}
              />
            </div>

            {error && <p className="auth-error" role="alert">{error}</p>}

            <button className="primary-button auth-submit" disabled={submitting} type="submit">
              {submitting
                ? 'Aguarde...'
                : mode === 'login'
                  ? 'Entrar'
                  : 'Criar conta'}
              {!submitting && <ArrowRight size={17} aria-hidden="true" />}
            </button>
          </form>

          <p className="auth-switch">
            {mode === 'login' ? 'Ainda não tem uma conta?' : 'Já tem uma conta?'}
            <button
              onClick={() => switchMode(mode === 'login' ? 'register' : 'login')}
              type="button"
            >
              {mode === 'login' ? 'Criar conta' : 'Fazer login'}
            </button>
          </p>

          <div className="auth-divider"><span>ou</span></div>
          <button className="demo-button" onClick={onDemo} type="button">
            Explorar demonstração pública
          </button>
          <p className="auth-demo-note">
            A demonstração é compartilhada e somente para leitura. Não use dados pessoais.
          </p>
        </div>
      </section>
    </main>
  );
}
