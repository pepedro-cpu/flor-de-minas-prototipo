class ProdutoManager {
    constructor() {
        this.produto = null;
        this.quantidade = 1;
        this.fotos = [];
        this.fotoAtualIndex = 0;
        this.init();
    }

    async init() {
        const urlParams = new URLSearchParams(window.location.search);
        const produtoId = urlParams.get('id');
        
        if (produtoId) {
            await this.carregarProduto(produtoId);
            this.configurarEventos();
        } else {
            this.exibirErro('ID do produto não especificado');
        }
    }

    async carregarProduto(id) {
        try {
            const response = await fetch(`http://localhost:3000/api/produtos/${id}`);
            this.produto = await response.json();
            this.exibirProduto();
        } catch (error) {
            console.error('Erro ao carregar produto:', error);
            this.exibirErro('Produto não encontrado');
        }
    }

    exibirProduto() {
        if (!this.produto) return;

        // Atualizar informações básicas
        document.getElementById('produtoNome').textContent = this.produto.nome;
        document.getElementById('produtoDescricao').textContent = this.produto.descricao || 'Descrição não disponível';
        document.getElementById('produtoPreco').textContent = `R$ ${this.produto.preco.toFixed(2)}`;

        // Configurar fotos
        this.fotos = [this.produto.foto_principal];
        if (this.produto.fotos) {
            const fotosAdicionais = this.produto.fotos.split(',');
            this.fotos = [...this.fotos, ...fotosAdicionais];
        }

        this.exibirFotos();
    }

    exibirFotos() {
        const imagemPrincipal = document.getElementById('imagemPrincipal');
        const miniaturasContainer = document.getElementById('miniaturas');

        if (this.fotos.length > 0) {
            imagemPrincipal.src = `http://localhost:3000/uploads/${this.fotos[this.fotoAtualIndex]}`;
            imagemPrincipal.alt = this.produto.nome;
        }

        // Limpar miniaturas
        miniaturasContainer.innerHTML = '';

        // Adicionar miniaturas
        this.fotos.forEach((foto, index) => {
            const miniatura = document.createElement('div');
            miniatura.className = `miniatura ${index === this.fotoAtualIndex ? 'ativa' : ''}`;
            miniatura.innerHTML = `<img src="http://localhost:3000/uploads/${foto}" alt="${this.produto.nome}">`;
            
            miniatura.addEventListener('click', () => {
                this.mudarFoto(index);
            });

            miniaturasContainer.appendChild(miniatura);
        });
    }

    mudarFoto(index) {
        this.fotoAtualIndex = index;
        this.exibirFotos();
    }

    configurarEventos() {
        // Controles de quantidade
        document.getElementById('incrementar').addEventListener('click', () => {
            this.quantidade++;
            this.atualizarQuantidade();
        });

        document.getElementById('decrementar').addEventListener('click', () => {
            if (this.quantidade > 1) {
                this.quantidade--;
                this.atualizarQuantidade();
            }
        });

        // Favorito
        document.getElementById('favBtn').addEventListener('click', () => {
            this.toggleFavorito();
        });

        // Comprar agora
        document.querySelector('.btn-comprar').addEventListener('click', () => {
            this.comprarAgora();
        });
    }

    atualizarQuantidade() {
        document.getElementById('quantidade').textContent = this.quantidade;
    }

    toggleFavorito() {
        const favBtn = document.getElementById('favBtn');
        favBtn.classList.toggle('ativo');
        
        // Aqui você pode adicionar lógica para salvar nos favoritos
        const message = favBtn.classList.contains('ativo') ? 
            'Produto adicionado aos favoritos!' : 
            'Produto removido dos favoritos!';
        
        this.mostrarNotificacao(message);
    }

    comprarAgora() {
        this.adicionarAoCarrinho();
        window.location.href = 'checkout.html';
    }

    adicionarAoCarrinho() {
        if (!this.produto) return;

        const carrinho = JSON.parse(localStorage.getItem('carrinho')) || [];
        const itemExistente = carrinho.find(item => item.id === this.produto.id);
        
        if (itemExistente) {
            itemExistente.quantidade += this.quantidade;
        } else {
            carrinho.push({
                id: this.produto.id,
                nome: this.produto.nome,
                preco: this.produto.preco,
                quantidade: this.quantidade,
                foto: this.produto.foto_principal
            });
        }

        localStorage.setItem('carrinho', JSON.stringify(carrinho));
        this.mostrarNotificacao(`${this.produto.nome} adicionado ao carrinho!`);
        
        // Atualizar contador do carrinho
        if (window.carrinho) {
            window.carrinho.atualizarContador();
        }
    }

    exibirErro(mensagem) {
        const container = document.querySelector('.produto-container');
        container.innerHTML = `
            <div class="error-message">
                <h2>Erro</h2>
                <p>${mensagem}</p>
                <button class="button" onclick="window.location.href='index.html'">Voltar ao Catálogo</button>
            </div>
        `;
    }

    mostrarNotificacao(mensagem) {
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

// Função global para adicionar ao carrinho (usada no HTML)
function adicionarAoCarrinho() {
    if (window.produtoManager) {
        window.produtoManager.adicionarAoCarrinho();
    }
}

// Inicializar quando a página carregar
const produtoManager = new ProdutoManager();
window.produtoManager = produtoManager;