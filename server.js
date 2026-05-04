const express = require('express');
const path = require('path');
const dotenv = require('dotenv');

dotenv.config();
const app = express();
const port = 3000;

// Middleware essencial para ler o que o Fetch envia
app.use(express.json()); 
app.use(express.urlencoded({ extended: true }));
app.set('view engine', 'ejs');
app.set('views', path.resolve(__dirname, 'views'));
app.use(express.static(path.join(__dirname, 'public')));

let usuarioLogado = false; // Controle simples de sessão para o exercício

let projetos = [
    { "titulo": "Análise de dados", "tecnologias": "Pandas, Flask", "descricao": "Atuei na linha de frente...", "link": "#" }
];

let certificacoes = [
    { "nome": "Python Bradesco", "instituicao": "Bradesco", "status": "Concluido" }
];

// --- ROTAS DE PÁGINAS ---
app.get('/', (req, res) => res.render('index', { logado: usuarioLogado }));
app.get('/login', (req, res) => res.render('login'));
app.get('/projetos', (req, res) => res.render('projetos', { projetos, logado: usuarioLogado }));
app.get('/certificacoes', (req, res) => res.render('sobre', { certificacoes, logado: usuarioLogado }));

// --- API ENDPOINTS (O que o Thunder Client vai testar) ---

// Login
app.post('/api/login', (req, res) => {
    const { email, senha } = req.body;
    if (email === "admin@fatec.br" && senha === "123456") {
        usuarioLogado = true;
        return res.json({ success: true });
    }
    res.status(401).json({ success: false, message: "Acesso negado" });
});

// GET - Pegar todos os projetos
app.get('/api/projetos', (req, res) => {
    res.json(projetos);
});

// Projetos CRUD
app.post('/api/projetos', (req, res) => {
    projetos.push(req.body);
    res.status(201).json(req.body);
});

app.put('/api/projetos', (req, res) => {
    const { titulo, tecnologias, descricao, link } = req.body;
    const index = projetos.findIndex(p => p.titulo === titulo);
    if (index !== -1) {
        projetos[index] = { titulo, tecnologias, descricao, link };
        return res.json(projetos[index]);
    }
    res.status(404).json({ error: "Não encontrado" });
});

app.delete('/api/projetos', (req, res) => {
    const { titulo } = req.body;
    projetos = projetos.filter(p => p.titulo !== titulo);
    res.json({ success: true });
});

// --- API ENDPOINTS PARA CERTIFICAÇÕES ---

// GET - Pegar todas as certificações
app.get('/api/certificacoes', (req, res) => {
    res.json(certificacoes);
});

// Adicionar Certificação
app.post('/api/certificacoes', (req, res) => {
    const { nome, instituicao, status } = req.body;
    
    // Verifica se os dados chegaram
    if (!nome || !instituicao || !status) {
        return res.status(400).json({ error: "Campos obrigatórios faltando" });
    }

    const novaCert = { nome, instituicao, status };
    certificacoes.push(novaCert);
    res.status(201).json(novaCert);
});

// Editar Certificação (Opcional, mas bom ter)
app.put('/api/certificacoes', (req, res) => {
    const { nome, instituicao, status } = req.body;
    const index = certificacoes.findIndex(c => c.nome === nome);
    
    if (index !== -1) {
        certificacoes[index] = { nome, instituicao, status };
        return res.json(certificacoes[index]);
    }
    res.status(404).json({ error: "Certificação não encontrada" });
});

// Deletar Certificação
app.delete('/api/certificacoes', (req, res) => {
    const { nome } = req.body;
    const inicialTamanho = certificacoes.length;
    
    certificacoes = certificacoes.filter(c => c.nome !== nome);
    
    if (certificacoes.length < inicialTamanho) {
        return res.json({ success: true });
    }
    res.status(404).json({ error: "Certificação não encontrada" });
});

app.listen(port, () => console.log(`Rodando em http://localhost:${port}`));
