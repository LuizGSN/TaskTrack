INSERT INTO tasks (title, description, status, priority)
SELECT sample.title, sample.description, sample.status, sample.priority
FROM (VALUES
  ('Planejar a semana', 'Separar as tarefas principais e reservar tempo para cada uma.', 'pending', 'urgent'),
  ('Revisar documentação', 'Conferir os passos de instalação e os exemplos da API.', 'pending', 'normal'),
  ('Ajustar interface mobile', 'Verificar formulários, filtros e lista em telas pequenas.', 'completed', 'normal'),
  ('Publicar atualização', 'Gerar build e validar o fluxo principal antes do deploy.', 'pending', 'normal')
) AS sample(title, description, status, priority)
WHERE NOT EXISTS (
  SELECT 1
  FROM tasks
  WHERE tasks.title = sample.title
);
