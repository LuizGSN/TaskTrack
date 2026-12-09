import React from 'react';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { authApi, tasksApi } from './api.js';
import App from './App.jsx';

vi.mock('./api.js', () => ({
  authApi: {
    me: vi.fn(),
    login: vi.fn(),
    register: vi.fn(),
    logout: vi.fn()
  },
  tasksApi: {
    list: vi.fn(),
    demoList: vi.fn(),
    create: vi.fn(),
    update: vi.fn(),
    remove: vi.fn()
  }
}));

const testUser = { id: 21, email: 'luiz@example.com' };

async function renderAuthenticatedApp() {
  authApi.me.mockResolvedValue({ user: testUser });
  render(<App />);
  expect(await screen.findByRole('heading', { name: 'Minhas tarefas' })).toBeInTheDocument();
}

describe('TaskTrack authentication and workspace', () => {
  beforeEach(() => {
    authApi.me.mockResolvedValue({ user: testUser });
    authApi.login.mockResolvedValue({ user: testUser });
    authApi.register.mockResolvedValue({ user: testUser });
    authApi.logout.mockResolvedValue(null);
    tasksApi.list.mockResolvedValue([]);
    tasksApi.demoList.mockResolvedValue([]);
    tasksApi.create.mockResolvedValue({});
    tasksApi.update.mockResolvedValue({});
    tasksApi.remove.mockResolvedValue(null);
  });

  afterEach(() => {
    cleanup();
    window.localStorage.clear();
    document.documentElement.removeAttribute('data-theme');
  });

  it('shows the sign-in form and opens public demo in read-only mode', async () => {
    authApi.me.mockRejectedValueOnce({ status: 401, message: 'Faça login para continuar.' });
    render(<App />);

    expect(await screen.findByRole('heading', { name: 'Entrar na sua conta' })).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Explorar demonstração pública' }));

    expect(await screen.findByRole('heading', { name: 'Demonstração pública' })).toBeInTheDocument();
    expect(screen.getByText(/somente para leitura/i)).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Criar tarefa' })).not.toBeInTheDocument();
    await waitFor(() => expect(tasksApi.demoList).toHaveBeenCalled());
    expect(tasksApi.list).not.toHaveBeenCalled();
  });

  it('registers a new account and enters the private workspace', async () => {
    authApi.me.mockRejectedValueOnce({ status: 401, message: 'Faça login para continuar.' });
    render(<App />);
    await screen.findByRole('heading', { name: 'Entrar na sua conta' });
    fireEvent.change(screen.getByLabelText('E-mail'), { target: { value: 'luiz@example.com' } });
    fireEvent.change(screen.getByLabelText('Senha'), { target: { value: 'senha-forte-2026' } });
    fireEvent.click(screen.getByRole('button', { name: 'Criar conta' }));
    fireEvent.click(await screen.findByRole('button', { name: 'Criar conta' }));

    expect(await screen.findByRole('heading', { name: 'Minhas tarefas' })).toBeInTheDocument();
    expect(authApi.register).toHaveBeenCalledWith({
      email: 'luiz@example.com',
      password: 'senha-forte-2026'
    });
  });

  it('rejects short passwords before sending authentication requests', async () => {
    authApi.me.mockRejectedValueOnce({ status: 401, message: 'Faça login para continuar.' });
    render(<App />);
    await screen.findByRole('heading', { name: 'Entrar na sua conta' });
    fireEvent.change(screen.getByLabelText('E-mail'), { target: { value: 'luiz@example.com' } });
    fireEvent.change(screen.getByLabelText('Senha'), { target: { value: 'curta' } });
    fireEvent.click(screen.getByRole('button', { name: 'Entrar' }));

    expect(await screen.findByRole('alert')).toHaveTextContent('12 caracteres');
    expect(authApi.login).not.toHaveBeenCalled();
  });

  it('displays the signed-in email and keeps task creation available', async () => {
    render(<App />);

    expect(await screen.findByText('luiz@example.com')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Criar tarefa' })).toBeInTheDocument();
    expect(await screen.findByText('Sua lista está pronta')).toBeInTheDocument();
  });

  it('shows a validation message instead of creating a task without a title', async () => {
    await renderAuthenticatedApp();
    fireEvent.click(screen.getByRole('button', { name: 'Criar tarefa' }));

    expect(await screen.findByText('Informe o título da tarefa.')).toBeInTheDocument();
    expect(tasksApi.create).not.toHaveBeenCalled();
  });

  it('persists theme changes between visits', async () => {
    await renderAuthenticatedApp();
    fireEvent.click(screen.getByRole('button', { name: 'Ativar modo claro' }));

    await waitFor(() => {
      expect(document.documentElement).toHaveAttribute('data-theme', 'light');
      expect(window.localStorage.getItem('tasktrack-theme')).toBe('light');
    });
  });

  it('restores saved filters scoped to the signed-in account', async () => {
    window.localStorage.setItem('tasktrack-filters-21', JSON.stringify({
      status: '',
      priority: '',
      search: 'documentação',
      sort: 'createdAt',
      order: 'desc'
    }));

    render(<App />);

    expect(await screen.findByRole('searchbox', { name: 'Buscar' })).toHaveValue('documentação');
  });

  it('offers a retry when private tasks cannot be loaded', async () => {
    tasksApi.list
      .mockRejectedValueOnce(new Error('API indisponível'))
      .mockResolvedValueOnce([]);

    await renderAuthenticatedApp();
    expect(await screen.findByText('Não foi possível carregar as tarefas')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Tentar novamente' }));

    expect(await screen.findByText('Sua lista está pronta')).toBeInTheDocument();
  });

  it('logs out and returns to the sign-in form', async () => {
    await renderAuthenticatedApp();
    fireEvent.click(screen.getByRole('button', { name: 'Sair' }));

    expect(await screen.findByRole('heading', { name: 'Entrar na sua conta' })).toBeInTheDocument();
    expect(authApi.logout).toHaveBeenCalledOnce();
  });
});
