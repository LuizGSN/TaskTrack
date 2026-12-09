import express from 'express';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import {
  createTask,
  deleteTask,
  findTaskById,
  listDemoTasks,
  listTasks,
  updateTask
} from './tasksRepository.js';
import { parseId, validateTaskFilters, validateTaskPayload } from './validation.js';
import authRouter from './authRoutes.js';
import { requireAuth } from './auth.js';

const app = express();
const allowedOrigins = process.env.ALLOWED_ORIGINS
  ?.split(',')
  .map((origin) => origin.trim())
  .filter(Boolean);

app.use(cors({
  origin: (origin, callback) => callback(null, !origin || allowedOrigins?.includes(origin)),
  credentials: true
}));
app.use(express.json({ limit: '16kb' }));
app.use(cookieParser());
app.set('trust proxy', process.env.NODE_ENV === 'production' ? 1 : false);
app.use('/auth', authRouter);

app.get('/health', (_request, response) => {
  response.json({ status: 'ok' });
});

app.get('/demo/tasks', async (request, response, next) => {
  try {
    const { filters, errors } = validateTaskFilters(request.query);

    if (errors.length > 0) {
      return response.status(400).json({ errors });
    }

    const tasks = await listDemoTasks(filters);
    return response.json(tasks);
  } catch (error) {
    return next(error);
  }
});

app.use('/tasks', requireAuth);

app.post('/tasks', async (request, response, next) => {
  try {
    const { data, errors } = validateTaskPayload(request.body);

    if (errors.length > 0) {
      return response.status(400).json({ errors });
    }

    const task = await createTask(request.user.id, data);
    return response.status(201).json(task);
  } catch (error) {
    return next(error);
  }
});

app.get('/tasks', async (request, response, next) => {
  try {
    const { filters, errors } = validateTaskFilters(request.query);

    if (errors.length > 0) {
      return response.status(400).json({ errors });
    }

    const tasks = await listTasks(request.user.id, filters);
    return response.json(tasks);
  } catch (error) {
    return next(error);
  }
});

app.get('/tasks/:id', async (request, response, next) => {
  try {
    const id = parseId(request.params.id);

    if (!id) {
      return response.status(400).json({ errors: ['ID inválido.'] });
    }

    const task = await findTaskById(id, request.user.id);

    if (!task) {
      return response.status(404).json({ errors: ['Tarefa não encontrada.'] });
    }

    return response.json(task);
  } catch (error) {
    return next(error);
  }
});

async function handleUpdate(request, response, next, partial) {
  try {
    const id = parseId(request.params.id);

    if (!id) {
      return response.status(400).json({ errors: ['ID inválido.'] });
    }

    const { data, errors } = validateTaskPayload(request.body, { partial });

    if (errors.length > 0) {
      return response.status(400).json({ errors });
    }

    const task = await updateTask(id, request.user.id, data);

    if (!task) {
      return response.status(404).json({ errors: ['Tarefa não encontrada.'] });
    }

    return response.json(task);
  } catch (error) {
    return next(error);
  }
}

app.put('/tasks/:id', (request, response, next) => {
  return handleUpdate(request, response, next, false);
});

app.patch('/tasks/:id', (request, response, next) => {
  return handleUpdate(request, response, next, true);
});

app.delete('/tasks/:id', async (request, response, next) => {
  try {
    const id = parseId(request.params.id);

    if (!id) {
      return response.status(400).json({ errors: ['ID inválido.'] });
    }

    const deleted = await deleteTask(id, request.user.id);

    if (!deleted) {
      return response.status(404).json({ errors: ['Tarefa não encontrada.'] });
    }

    return response.status(204).send();
  } catch (error) {
    return next(error);
  }
});

app.use((error, _request, response, _next) => {
  console.error(error);
  return response.status(500).json({ errors: ['Erro interno do servidor.'] });
});

export default app;
