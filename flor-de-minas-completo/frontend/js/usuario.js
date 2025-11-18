class UsuarioManager {
    constructor() {
        this.usuario = null;
        this.favoritos = [];
        this.pedidos = [];
        this.init();
    }

    async init() {
        await this.carregarUsuario();
        await this.carregarFavoritos();
        await this.carregarPedidos();
        this.configurarEventos();
    }

    async carregarUsuario() {
        // Simular dados do usuário (em um sistema real, viria do backend)
        this.usuario = {
            nome: 'Maria da Silva',
            email: 'maria@example.com',
            telefone: '(31) 9 9521-5627',
            endereco: 'Rua das Flores, 132 — Belo Horizonte, MG',
            observacoes: 'Prefiro flores com frequência suave.'
        };

        this.exibirUsuario();
    }

    async carregarFavoritos() {
        try {
            // Em um sistema real, isso viria da API
            // const response = await fetch(`http://localhost:3000/api/favoritos/${usuarioId}`);
            // this.favoritos = await response.json();
            
            // Simular favoritos
            this.favoritos = [
                {
                    id: 1,
                    nome: 'Rosa Vermelha',
                    preco: 149.90,
                    foto_principal: 'rosa.jpg'
                },
                {
                    id: 2,
                    nome: 'Girassol',
                    preco: 113.90,
                    foto_principal: 'girassol.jpg'
                }
            ];

            this.exibirFavoritos();
        } catch (error) {
            console.error('Erro ao carregar favoritos:', error);
        }
    }

    async carregarPedidos() {
        try {
            // Em um sistema real, isso viria da API
            // const response = await fetch(`http://localhost:3000/api/pedidos/usuario/${usuarioId}`);
            // this.pedidos = await response.json();
            
            // Simular pedidos
            this.pedidos = [
                {
                    codigo: 'PD001',
                    produtos: [
                        { nome: 'Rosa Vermelha', quantidade: 6, preco: 149.90 }
                    ],
                    total: 899.40,
                    status: 'entregue',
                    data: '30/10/2023'
                },
                {
                    codigo: 'PD002',
                    produtos: [
                        { nome: 'Buxinho Branco', quantidade: 1, preco: 89.90 }
                    ],
                    total: 89.90,
                    status: 'pendente',
                    data: '07/12/2023'
                }
            ];

            this.exibirPedidos();
        } catch (error) {
            console.error('Erro ao carregar pedidos:', error);
        }
    }

    exibirUsuario() {
        if (!this.usuario) return;

        document.getElementById('usuarioNome').textContent = this.usuario.nome;
        document.getElementById('usuarioEmail').textContent = this.usuario.email;
        document.getElementById('usuarioTelefone').textContent = this.usuario.telefone;
        document.getElementById('usuarioEndereco').textContent = this.usuario.endereco;
        document.getElementById('usuarioObservacoes').textContent = this.usuario.observacoes;
    }

    exibirFavoritos() {
        const container = document.getElementById('favoritos-list');
        
        if (this.favoritos.length === 0) {
            container.innerHTML = '<p class="no-data">Nenhum produto favoritado</p>';
            return;
        }

        container.innerHTML = this.favoritos.map(favorito => `
            <div class="favorito-item" data-id="${favorito.id}">
                <img src="http://localhost:3000/uploads/${favorito.foto_principal}" 
                     alt="${favorito.nome}"
                     onerror="this.src='https://via.placeholder.com/200x120/4a0f57/ffffff?text=Flor'">
                <div class="nome">${favorito.nome}</div>
                <div class="preco">R$ ${favorito.preco.toFixed(2)}</div>
                <button class="button small ghost" onclick="usuario.removerFavorito(${favorito.id})">
                    Remover
                </button>
            </div>
        `).join('');
    }

    exibirPedidos() {
        const container = document.getElementById('pedidos-list');
        
        if (this.pedidos.length === 0) {
            container.innerHTML = '<p class="no-data">Nenhum pedido realizado</p>';
            return;
        }

        container.innerHTML = this.pedidos.map(pedido => `
            <div class="pedido-item">
                <div class="pedido-header">
                    <span class="pedido-codigo">${pedido.codigo}</span>
                    <span class="pedido-status status-${pedido.status}">${pedido.status}</span>
                </div>
                <div class="pedido-produtos">
                    ${pedido.produtos.map(produto => `
                        <div class="pedido-produto">
                            <span>${produto.nome} (${produto.quantidade}x)</span>
                            <span>R$ ${(produto.preco * produto.quantidade).toFixed(2)}</span>
                        </div>
                    `).join('')}
                </div>
                <div class="pedido-total">
                    Total: R$ ${pedido.total.toFixed(2)}
                </div>
                <div class="pedido-data">
                    Realizado em ${pedido.data}
                </div>
            </div>
        `).join('');
    }

    async removerFavorito(produtoId) {
        try {
            // Em um sistema real, faria uma requisição para a API
            // await fetch(`http://localhost:3000/api/favoritos/${usuarioId}/${produtoId}`, {
            //     method: 'DELETE'
            // });
            
            this.favoritos = this.favoritos.filter(f => f.id !== produtoId);
            this.exibirFavoritos();
            this.mostrarNotificacao('Produto removido dos favoritos');
        } catch (error) {
            console.error('Erro ao remover favorito:', error);
            this.mostrarNotificacao('Erro ao remover favorito', 'error');
        }
    }

    configurarEventos() {
        // Configurar eventos de edição (se necessário)
    }

    mostrarNotificacao(mensagem, tipo = 'success') {
        const notificacao = document.createElement('div');
        notificacao.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            background: ${tipo === 'success' ? '#6aa84f' : '#e74c3c'};
            color: white;
            padding: 12px 20px;
            border-radius: 8px;
            box-shadow: 0 4px 12px rgba(0,0,0,0.15);
            z-index: 10000;
            animation: slideIn 0.3s ease;
        `;
        notificacao.textContent = mensagem;
        
        document.body.appendChild(notificacao);
        
        setTimeout(() => {
            notificacao.style.animation = 'slideOut 0.3s ease';
            setTimeout(() => notificacao.remove(), 300);
        }, 3000);
    }
}

// Inicializar quando a página carregar
const usuario = new UsuarioManager();