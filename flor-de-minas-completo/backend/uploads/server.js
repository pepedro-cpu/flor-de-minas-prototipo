const express = require('express');
const session = require('express-session');
const sqlite3 = require('sqlite3').verbose();
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const cors = require('cors');
const bcrypt = require('bcryptjs');

const app = express();
const PORT = 3000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use('/uploads', express.static('uploads'));
app.use(session({
    secret: 'flor-de-minas-secret-key-2025',
    resave: false,
    saveUninitialized: true,
    cookie: { secure: false, maxAge: 24 * 60 * 60 * 1000 }
}));

// Configuração do multer para upload de imagens
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        const uploadPath = 'uploads/';
        if (!fs.existsSync(uploadPath)) {
            fs.mkdirSync(uploadPath, { recursive: true });
        }
        cb(null, uploadPath);
    },
    filename: (req, file, cb) => {
        cb(null, Date.now() + '-' + Math.round(Math.random() * 1E9) + path.extname(file.originalname));
    }
});
const upload = multer({ 
    storage: storage,
    limits: { fileSize: 10 * 1024 * 1024 } // 10MB
});

// Configuração do banco de dados
const db = new sqlite3.Database('./database.db', (err) => {
    if (err) {
        console.error('Erro ao conectar com o banco de dados:', err.message);
    } else {
        console.log('Conectado ao banco de dados SQLite.');
        initializeDatabase();
    }
});

function initializeDatabase() {
    // Tabela de administradores
    db.run(`CREATE TABLE IF NOT EXISTS administradores (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        usuario TEXT UNIQUE NOT NULL,
        senha TEXT NOT NULL,
        createdAt DATETIME DEFAULT CURRENT_TIMESTAMP
    )`);

    // Tabela de produtos
    db.run(`CREATE TABLE IF NOT EXISTS produtos (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        nome TEXT NOT NULL,
        preco REAL NOT NULL,
        quantidade INTEGER NOT NULL,
        descricao TEXT,
        hashtags TEXT,
        foto_principal TEXT,
        fotos TEXT,
        ativo BOOLEAN DEFAULT 1,
        createdAt DATETIME DEFAULT CURRENT_TIMESTAMP
    )`);

    // Tabela de usuários
    db.run(`CREATE TABLE IF NOT EXISTS usuarios (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        nome TEXT,
        email TEXT UNIQUE,
        telefone TEXT,
        endereco TEXT,
        observacoes TEXT,
        createdAt DATETIME DEFAULT CURRENT_TIMESTAMP
    )`);

    // Tabela de pedidos
    db.run(`CREATE TABLE IF NOT EXISTS pedidos (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        codigo TEXT UNIQUE,
        usuario_id INTEGER,
        cliente_nome TEXT,
        cliente_telefone TEXT,
        cliente_endereco TEXT,
        produtos TEXT,
        total REAL,
        status TEXT DEFAULT 'pendente',
        forma_pagamento TEXT,
        mensagem_cartao TEXT,
        arrumado BOOLEAN DEFAULT 0,
        entregue BOOLEAN DEFAULT 0,
        createdAt DATETIME DEFAULT CURRENT_TIMESTAMP
    )`);

    // Tabela de favoritos
    db.run(`CREATE TABLE IF NOT EXISTS favoritos (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        usuario_id INTEGER,
        produto_id INTEGER,
        createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
        UNIQUE(usuario_id, produto_id)
    )`);

    // Inserir admin padrão
    const senhaPadrao = bcrypt.hashSync('12345', 10);
    db.run(`INSERT OR IGNORE INTO administradores (usuario, senha) VALUES (?, ?)`, ['adm', senhaPadrao]);
}

// ==================== ROTAS DE AUTENTICAÇÃO ====================
app.post('/api/admin/login', (req, res) => {
    const { usuario, senha } = req.body;
    
    db.get('SELECT * FROM administradores WHERE usuario = ?', [usuario], (err, row) => {
        if (err) {
            return res.status(500).json({ error: 'Erro no servidor' });
        }
        
        if (!row) {
            return res.status(401).json({ error: 'Usuário não encontrado' });
        }

        if (bcrypt.compareSync(senha, row.senha)) {
            req.session.adminLoggedIn = true;
            req.session.adminUser = usuario;
            res.json({ success: true, message: 'Login realizado com sucesso' });
        } else {
            res.status(401).json({ error: 'Senha incorreta' });
        }
    });
});

app.post('/api/admin/logout', (req, res) => {
    req.session.destroy();
    res.json({ success: true, message: 'Logout realizado' });
});

app.get('/api/admin/check', (req, res) => {
    if (req.session.adminLoggedIn) {
        res.json({ loggedIn: true, user: req.session.adminUser });
    } else {
        res.json({ loggedIn: false });
    }
});

// ==================== ROTAS DE PRODUTOS ====================
app.get('/api/produtos', (req, res) => {
    db.all('SELECT * FROM produtos WHERE ativo = 1 ORDER BY createdAt DESC', (err, rows) => {
        if (err) {
            res.status(500).json({ error: err.message });
            return;
        }
        res.json(rows);
    });
});

app.get('/api/produtos/:id', (req, res) => {
    const id = req.params.id;
    db.get('SELECT * FROM produtos WHERE id = ?', [id], (err, row) => {
        if (err) {
            res.status(500).json({ error: err.message });
            return;
        }
        if (!row) {
            res.status(404).json({ error: 'Produto não encontrado' });
            return;
        }
        res.json(row);
    });
});

app.post('/api/produtos', upload.fields([{ name: 'foto_principal', maxCount: 1 }, { name: 'fotos', maxCount: 10 }]), (req, res) => {
    if (!req.session.adminLoggedIn) {
        return res.status(401).json({ error: 'Não autorizado' });
    }

    const { nome, preco, quantidade, descricao, hashtags } = req.body;
    
    let foto_principal = null;
    let fotos_adicionais = [];

    if (req.files['foto_principal']) {
        foto_principal = req.files['foto_principal'][0].filename;
    }

    if (req.files['fotos']) {
        fotos_adicionais = req.files['fotos'].map(file => file.filename);
    }

    const fotos_str = fotos_adicionais.join(',');

    db.run(
        `INSERT INTO produtos (nome, preco, quantidade, descricao, hashtags, foto_principal, fotos) 
         VALUES (?, ?, ?, ?, ?, ?, ?)`,
        [nome, parseFloat(preco), parseInt(quantidade), descricao, hashtags, foto_principal, fotos_str],
        function(err) {
            if (err) {
                res.status(500).json({ error: err.message });
                return;
            }
            res.json({ 
                success: true, 
                id: this.lastID,
                message: 'Produto adicionado com sucesso'
            });
        }
    );
});

app.put('/api/produtos/:id', upload.fields([{ name: 'foto_principal', maxCount: 1 }, { name: 'fotos', maxCount: 10 }]), (req, res) => {
    if (!req.session.adminLoggedIn) {
        return res.status(401).json({ error: 'Não autorizado' });
    }

    const id = req.params.id;
    const { nome, preco, quantidade, descricao, hashtags } = req.body;
    
    let updateFields = [];
    let values = [];

    if (nome) { updateFields.push("nome = ?"); values.push(nome); }
    if (preco) { updateFields.push("preco = ?"); values.push(parseFloat(preco)); }
    if (quantidade) { updateFields.push("quantidade = ?"); values.push(parseInt(quantidade)); }
    if (descricao) { updateFields.push("descricao = ?"); values.push(descricao); }
    if (hashtags) { updateFields.push("hashtags = ?"); values.push(hashtags); }

    if (req.files['foto_principal']) {
        updateFields.push("foto_principal = ?");
        values.push(req.files['foto_principal'][0].filename);
    }

    if (req.files['fotos']) {
        const fotos_adicionais = req.files['fotos'].map(file => file.filename);
        updateFields.push("fotos = ?");
        values.push(fotos_adicionais.join(','));
    }

    values.push(id);

    db.run(
        `UPDATE produtos SET ${updateFields.join(", ")} WHERE id = ?`,
        values,
        function(err) {
            if (err) {
                res.status(500).json({ error: err.message });
                return;
            }
            res.json({ 
                success: true, 
                changes: this.changes,
                message: 'Produto atualizado com sucesso'
            });
        }
    );
});

app.delete('/api/produtos/:id', (req, res) => {
    if (!req.session.adminLoggedIn) {
        return res.status(401).json({ error: 'Não autorizado' });
    }

    const id = req.params.id;
    db.run("UPDATE produtos SET ativo = 0 WHERE id = ?", [id], function(err) {
        if (err) {
            res.status(500).json({ error: err.message });
            return;
        }
        res.json({ 
            success: true, 
            changes: this.changes,
            message: 'Produto excluído com sucesso'
        });
    });
});

// ==================== ROTAS DE PEDIDOS ====================
app.get('/api/pedidos', (req, res) => {
    if (!req.session.adminLoggedIn) {
        return res.status(401).json({ error: 'Não autorizado' });
    }

    db.all('SELECT * FROM pedidos ORDER BY createdAt DESC', (err, rows) => {
        if (err) {
            res.status(500).json({ error: err.message });
            return;
        }
        
        // Parse dos produtos
        const pedidos = rows.map(pedido => {
            try {
                pedido.produtos = JSON.parse(pedido.produtos);
            } catch (e) {
                pedido.produtos = [];
            }
            return pedido;
        });
        
        res.json(pedidos);
    });
});

app.post('/api/pedidos', (req, res) => {
    const { cliente_nome, cliente_telefone, cliente_endereco, produtos, total, forma_pagamento, mensagem_cartao } = req.body;
    
    const codigo = 'PD' + Date.now();
    
    db.run(
        `INSERT INTO pedidos (codigo, cliente_nome, cliente_telefone, cliente_endereco, produtos, total, forma_pagamento, mensagem_cartao) 
         VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
        [codigo, cliente_nome, cliente_telefone, cliente_endereco, JSON.stringify(produtos), parseFloat(total), forma_pagamento, mensagem_cartao],
        function(err) {
            if (err) {
                res.status(500).json({ error: err.message });
                return;
            }
            res.json({ 
                success: true, 
                id: this.lastID,
                codigo: codigo,
                message: 'Pedido realizado com sucesso'
            });
        }
    );
});

app.put('/api/pedidos/:id', (req, res) => {
    if (!req.session.adminLoggedIn) {
        return res.status(401).json({ error: 'Não autorizado' });
    }

    const id = req.params.id;
    const { arrumado, entregue } = req.body;
    
    let updateFields = [];
    let values = [];

    if (arrumado !== undefined) { updateFields.push("arrumado = ?"); values.push(arrumado ? 1 : 0); }
    if (entregue !== undefined) { updateFields.push("entregue = ?"); values.push(entregue ? 1 : 0); }

    values.push(id);

    db.run(
        `UPDATE pedidos SET ${updateFields.join(", ")} WHERE id = ?`,
        values,
        function(err) {
            if (err) {
                res.status(500).json({ error: err.message });
                return;
            }
            res.json({ 
                success: true, 
                changes: this.changes,
                message: 'Pedido atualizado com sucesso'
            });
        }
    );
});

// ==================== ROTAS DE USUÁRIOS ====================
app.post('/api/usuarios', (req, res) => {
    const { nome, email, telefone, endereco, observacoes } = req.body;
    
    db.run(
        `INSERT INTO usuarios (nome, email, telefone, endereco, observacoes) 
         VALUES (?, ?, ?, ?, ?)`,
        [nome, email, telefone, endereco, observacoes],
        function(err) {
            if (err) {
                res.status(500).json({ error: err.message });
                return;
            }
            res.json({ 
                success: true, 
                id: this.lastID,
                message: 'Usuário criado com sucesso'
            });
        }
    );
});

// ==================== ROTAS DE FAVORITOS ====================
app.post('/api/favoritos', (req, res) => {
    const { usuario_id, produto_id } = req.body;
    
    db.run(
        `INSERT OR IGNORE INTO favoritos (usuario_id, produto_id) VALUES (?, ?)`,
        [usuario_id, produto_id],
        function(err) {
            if (err) {
                res.status(500).json({ error: err.message });
                return;
            }
            res.json({ 
                success: true, 
                id: this.lastID,
                message: 'Produto adicionado aos favoritos'
            });
        }
    );
});

app.delete('/api/favoritos/:usuario_id/:produto_id', (req, res) => {
    const { usuario_id, produto_id } = req.params;
    
    db.run(
        `DELETE FROM favoritos WHERE usuario_id = ? AND produto_id = ?`,
        [usuario_id, produto_id],
        function(err) {
            if (err) {
                res.status(500).json({ error: err.message });
                return;
            }
            res.json({ 
                success: true, 
                changes: this.changes,
                message: 'Produto removido dos favoritos'
            });
        }
    );
});

app.get('/api/favoritos/:usuario_id', (req, res) => {
    const usuario_id = req.params.usuario_id;
    
    db.all(
        `SELECT p.* FROM produtos p 
         INNER JOIN favoritos f ON p.id = f.produto_id 
         WHERE f.usuario_id = ? AND p.ativo = 1`,
        [usuario_id],
        (err, rows) => {
            if (err) {
                res.status(500).json({ error: err.message });
                return;
            }
            res.json(rows);
        }
    );
});

// Servir arquivos estáticos do frontend
app.use(express.static('../frontend'));

// Rota padrão para o frontend
app.get('*', (req, res) => {
    res.sendFile(path.join(__dirname, '../frontend/index.html'));
});

app.listen(PORT, () => {
    console.log(`🚀 Servidor Flor de Minas rodando na porta ${PORT}`);
    console.log(`📁 Acesse: http://localhost:${PORT}`);
});