class CatalogoManager {
    constructor() {
        this.produtos = [];
        this.carrinho = JSON.parse(localStorage.getItem('carrinho')) || [];
        this.init();
    }

    async init() {
        await this.carregarProdutos();
        this.configurarEventos();
        this.atualizarContadorCarrinho();
    }

    

    exibirProdutos() {
        const catalogo = document.querySelector('.catalogo');
        
        if (this.produtos.length === 0) {
            catalogo.innerHTML = `
                <div class="sem-produtos">
                    <h2>Sem produtos à venda</h2>
                    <p>Nenhum produto disponível no momento</p>
                </div>
            `;
            return;
        }

        catalogo.innerHTML = this.produtos.map(produto => `
            <div class="produto" data-nome="${produto.nome.toLowerCase()}" data-id="${produto.id}">
                <img src="http://localhost:3000/uploads/${produto.foto_principal}" 
                     alt="${produto.nome}"
                     onerror="this.src='https://via.placeholder.com/250x180/4a0f57/ffffff?text=Flor'">
                <p class="nome">${produto.nome}</p>
                <p class="preco">R$ ${produto.preco.toFixed(2)}</p>
                <div class="produto-actions">
                    <button class="button small" onclick="catalogo.adicionarAoCarrinho(${produto.id})">
                        <i class="bi bi-cart-plus"></i> Carrinho
                    </button>
                </div>
            </div>
        `).join('');

        // Adicionar eventos de clique nos produtos
        document.querySelectorAll('.produto').forEach(produto => {
            produto.addEventListener('click', (e) => {
                if (!e.target.closest('.produto-actions')) {
                    const id = produto.dataset.id;
                    window.location.href = `produto.html?id=${id}`;
                }
            });
        });
    }

    exibirMensagemErro() {
        const catalogo = document.querySelector('.catalogo');
        catalogo.innerHTML = `
            <div class="sem-produtos">
                <h2>Erro ao carregar produtos</h2>
                <p>Verifique sua conexão com a internet</p>
                <button class="button" onclick="catalogo.carregarProdutos()">Tentar Novamente</button>
            </div>
        `;
    }

    configurarEventos() {
        // Busca em tempo real
        document.getElementById('campoBusca').addEventListener('input', (e) => {
            this.filtrarProdutos(e.target.value.toLowerCase());
        });

        // Botão de busca
        document.getElementById('btnBusca').addEventListener('click', () => {
            const termo = document.getElementById('campoBusca').value.toLowerCase();
            this.filtrarProdutos(termo);
        });

        // Filtros do menu
        document.getElementById('btnMaisVendidos').addEventListener('click', () => {
            this.filtrarPorHashtag('#maisvendido');
        });

        document.getElementById('btnOfertas').addEventListener('click', () => {
            this.filtrarPorHashtag('#oferta');
        });
    }

    filtrarProdutos(termo) {
        const produtos = document.querySelectorAll('.produto');
        
        produtos.forEach(produto => {
            const nome = produto.dataset.nome;
            if (nome.includes(termo)) {
                produto.style.display = 'block';
            } else {
                produto.style.display = 'none';
            }
        });
    }

    filtrarPorHashtag(hashtag) {
        const produtosFiltrados = this.produtos.filter(produto => 
            produto.hashtags && produto.hashtags.toLowerCase().includes(hashtag)
        );
        
        if (produtosFiltrados.length === 0) {
            this.exibirProdutos(); // Mostra todos se não encontrar
            return;
        }

        const catalogo = document.querySelector('.catalogo');
        catalogo.innerHTML = produtosFiltrados.map(produto => `
            <div class="produto" data-nome="${produto.nome.toLowerCase()}">
                <img src="http://localhost:3000/uploads/${produto.foto_principal}" 
                     alt="${produto.nome}"
                     onerror="this.src='https://via.placeholder.com/250x180/4a0f57/ffffff?text=Flor'">
                <p class="nome">${produto.nome}</p>
                <p class="preco">R$ ${produto.preco.toFixed(2)}</p>
            </div>
        `).join('');
    }

    adicionarAoCarrinho(produtoId) {
        const produto = this.produtos.find(p => p.id === produtoId);
        if (!produto) return;

        const itemExistente = this.carrinho.find(item => item.id === produtoId);
        
        if (itemExistente) {
            itemExistente.quantidade += 1;
        } else {
            this.carrinho.push({
                id: produto.id,
                nome: produto.nome,
                preco: produto.preco,
                quantidade: 1,
                foto: produto.foto_principal
            });
        }

        this.salvarCarrinho();
        this.atualizarContadorCarrinho();
        this.mostrarNotificacao(`${produto.nome} adicionado ao carrinho!`);
    }

    salvarCarrinho() {
        localStorage.setItem('carrinho', JSON.stringify(this.carrinho));
    }

    atualizarContadorCarrinho() {
        const totalItens = this.carrinho.reduce((total, item) => total + item.quantidade, 0);
        // Você pode adicionar um contador visual no header se quiser
        console.log(`Itens no carrinho: ${totalItens}`);
    }

    mostrarNotificacao(mensagem) {
        // Criar notificação temporária
        const notificacao = document.createElement('div');
        notificacao.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            background: var(--accent);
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
const catalogo = new CatalogoManager();

// Adicionar estilos de animação
const style = document.createElement('style');
style.textContent = `
    @keyframes slideIn {
        from { transform: translateX(100%); opacity: 0; }
        to { transform: translateX(0); opacity: 1; }
    }
    @keyframes slideOut {
        from { transform: translateX(0); opacity: 1; }
        to { transform: translateX(100%); opacity: 0; }
    }
`;
document.head.appendChild(style);