import express from 'express';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const app = express();
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PORT = process.env.PORT || 3000;
const MODEL = process.env.OPENAI_MODEL || 'gpt-6.3-astra';

app.disable('x-powered-by');
app.use(express.json({ limit: '20kb' }));
app.use((req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  res.setHeader('X-Frame-Options', 'SAMEORIGIN');
  next();
});
app.use(express.static(path.join(__dirname, 'public')));

// Limite simples por endereço IP para reduzir abuso do endpoint.
const buckets = new Map();
function rateLimit(req, res, next) {
  const key = req.ip;
  const now = Date.now();
  const entry = buckets.get(key) || { start: now, count: 0 };
  if (now - entry.start > 60_000) { entry.start = now; entry.count = 0; }
  entry.count += 1;
  buckets.set(key, entry);
  if (entry.count > 12) return res.status(429).json({ error: 'Atingiste o limite temporário. Tenta novamente dentro de um minuto.' });
  next();
}

const modes = {
  doubt: 'Responde à dúvida com clareza, começa pelo essencial e inclui um exemplo adequado ao secundário.',
  summary: 'Cria um resumo de estudo organizado, abrangente e rigoroso, com títulos curtos, conceitos-chave, exemplos e uma síntese final. Não inventes que cobre todo o programa oficial.',
  quiz: 'Cria um teste com 8 perguntas de escolha múltipla, quatro opções por pergunta. Não reveles as soluções imediatamente; coloca o gabarito no fim, separado e explicado.',
  steps: 'Explica o raciocínio passo a passo, sem saltar etapas. Se for um exercício, mostra o método e explica por que se faz cada passo.',
  exam: 'Prepara o aluno para avaliação/exame: identifica os conhecimentos relevantes, apresenta exercícios originais ao estilo de avaliação e critérios de resposta. Não afirmes que são perguntas oficiais.',
  plan: 'Cria um plano de estudo realista e organizado por sessões, com revisão ativa, prática e pausas. Se faltarem datas ou disponibilidade, declara as suposições em vez de inventar factos.'
};

app.post('/api/study', rateLimit, async (req, res) => {
  try {
    if (!process.env.OPENAI_API_KEY) {
      return res.status(503).json({ error: 'O servidor ainda não tem a chave de API configurada. A interface está pronta, mas falta ativar a ligação segura.' });
    }
    const { year, subject, mode, topic, question } = req.body || {};
    if (!['10.º ano', '11.º ano', '12.º ano'].includes(year)) return res.status(400).json({ error: 'Seleciona um ano válido.' });
    if (!Object.hasOwn(modes, mode)) return res.status(400).json({ error: 'Seleciona uma função válida.' });
    if (typeof question !== 'string' || !question.trim() || question.length > 5000) return res.status(400).json({ error: 'Escreve uma mensagem até 5000 caracteres.' });
    const safeSubject = typeof subject === 'string' ? subject.slice(0, 100) : '';
    const safeTopic = typeof topic === 'string' ? topic.slice(0, 160) : '';

    const instructions = `És a StudyHub AI, um assistente educativo para alunos do ensino secundário em Portugal. Responde sempre em português europeu. Contexto: ${year}; disciplina: ${safeSubject || 'não indicada'}; tema: ${safeTopic || 'não indicado'}. Tarefa: ${modes[mode]}\n\nRegras: sê pedagógico, rigoroso e adequado à idade; distingue factos de interpretações; não inventes obras, conteúdos curriculares, fórmulas ou critérios oficiais; quando não tiveres certeza, diz isso e recomenda confirmação nas Aprendizagens Essenciais, manuais ou com o professor. Não apresentes conteúdo protegido por direitos de autor em extensos excertos. Não peças dados pessoais. Ajuda o aluno a aprender, não apenas a copiar respostas.`;

    const response = await fetch('https://api.openai.com/v1/responses', {
      method: 'POST',
      headers: { 'Authorization': `Bearer ${process.env.OPENAI_API_KEY}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ model: MODEL, instructions, input: question.trim(), max_output_tokens: 1800 })
    });
    const payload = await response.json();
    if (!response.ok) {
      const message = payload?.error?.message || 'O serviço de IA devolveu um erro.';
      return res.status(response.status === 429 ? 429 : 502).json({ error: message });
    }
    const answer = payload.output_text || (payload.output || []).flatMap(x => x.content || []).filter(x => x.type === 'output_text').map(x => x.text).join('\n');
    if (!answer) return res.status(502).json({ error: 'A IA não devolveu texto. Tenta novamente.' });
    res.json({ answer });
  } catch (error) {
    console.error('StudyHub AI error:', error.message);
    res.status(500).json({ error: 'Ocorreu um erro no servidor. Tenta novamente mais tarde.' });
  }
});

app.listen(PORT, () => console.log(`StudyHub a funcionar na porta ${PORT}`));
