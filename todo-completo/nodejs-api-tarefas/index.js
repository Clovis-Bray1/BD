const express = require('express');
const cors = require('cors');
const pool = require('./db');
require('dotenv').config();

const app = express();
app.use(cors());
app.use(express.json());

// GET /tarefas - lista todas
app.get('/tarefas', async (req, res) => {
  try {
    const allTarefas = await pool.query('SELECT * FROM tarefas ORDER BY id');
    res.json(allTarefas.rows);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
});

// GET /tarefas/:id - busca uma
app.get('/tarefas/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const tarefa = await pool.query('SELECT * FROM tarefas WHERE id = $1', [id]);

    if (tarefa.rows.length === 0) return res.status(404).json({ error: 'Tarefa not found' });
    res.json(tarefa.rows[0]);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
});

// POST /tarefas - cria { title, completed? }
app.post('/tarefas', async (req, res) => {
  try {
    const { title, completed = false } = req.body;
    if (!title) return res.status(400).json({ error: 'title é obrigatório' });

    const newQuery = 'INSERT INTO tarefas (title, completed) VALUES ($1, $2) RETURNING *';
    const newTarefa = await pool.query(newQuery, [title, completed]);
    res.status(201).json(newTarefa.rows[0]);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
});

// PATCH ou PUT /tarefas/:id - edita { title?, completed? }
const atualizarTarefa = async (req, res) => {
  try {
    const { id } = req.params;
    const { title, completed } = req.body;
    const updateQuery = `
      UPDATE tarefas
         SET title = COALESCE($1, title),
             completed = COALESCE($2, completed)
       WHERE id = $3
       RETURNING *`;
    const updatedTarefa = await pool.query(updateQuery, [title ?? null, completed ?? null, id]);

    if (updatedTarefa.rows.length === 0) return res.status(404).json({ error: 'Tarefa not found' });
    res.json(updatedTarefa.rows[0]);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
};
app.patch('/tarefas/:id', atualizarTarefa);
app.put('/tarefas/:id', atualizarTarefa);

// DELETE /tarefas/:id - remove
app.delete('/tarefas/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const deleteQuery = 'DELETE FROM tarefas WHERE id = $1 RETURNING *';
    const deletedTarefa = await pool.query(deleteQuery, [id]);

    if (deletedTarefa.rows.length === 0) return res.status(404).json({ error: 'Tarefa not found' });
    res.json({ message: 'Tarefa deleted successfully' });
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
});

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});
