const API_URL = '/api';

async function request(path, options = {}) {
  let response;

  try {
    response = await fetch(`${API_URL}${path}`, {
      headers: {
        'Content-Type': 'application/json',
        ...options.headers
      },
      credentials: 'include',
      ...options
    });
  } catch (error) {
    if (error instanceof TypeError) {
      throw new Error('Não foi possível conectar à API. Verifique se o serviço está disponível.');
    }

    throw error;
  }

  if (response.status === 204) {
    return null;
  }

  let data;

  try {
    data = await response.json();
  } catch (error) {
    if (error instanceof SyntaxError) {
      throw new Error('A API retornou uma resposta inválida. Verifique a configuração do serviço.');
    }

    throw error;
  }

  if (!response.ok) {
    const error = new Error(data.errors?.[0] ?? 'Erro ao comunicar com a API.');
    error.status = response.status;
    throw error;
  }

  return data;
}

export const tasksApi = {
  list: (filters = {}) => {
    const params = new URLSearchParams();

    Object.entries(filters).forEach(([key, value]) => {
      if (value) {
        params.set(key, value);
      }
    });

    const query = params.toString();
    return request(`/tasks${query ? `?${query}` : ''}`);
  },
  create: (task) => request('/tasks', {
    method: 'POST',
    body: JSON.stringify(task)
  }),
  update: (id, task) => request(`/tasks/${id}`, {
    method: 'PATCH',
    body: JSON.stringify(task)
  }),
  remove: (id) => request(`/tasks/${id}`, {
    method: 'DELETE'
  }),
  demoList: (filters = {}) => {
    const params = new URLSearchParams();

    Object.entries(filters).forEach(([key, value]) => {
      if (value) {
        params.set(key, value);
      }
    });

    const query = params.toString();
    return request(`/demo/tasks${query ? `?${query}` : ''}`);
  }
};

export const authApi = {
  register: (credentials) => request('/auth/register', {
    method: 'POST',
    body: JSON.stringify(credentials)
  }),
  login: (credentials) => request('/auth/login', {
    method: 'POST',
    body: JSON.stringify(credentials)
  }),
  me: () => request('/auth/me'),
  logout: () => request('/auth/logout', {
    method: 'POST'
  })
};
