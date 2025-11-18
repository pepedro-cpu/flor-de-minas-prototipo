// Funções utilitárias globais
class Utils {
    static formatarPreco(preco) {
        return new Intl.NumberFormat('pt-BR', {
            style: 'currency',
            currency: 'BRL'
        }).format(preco);
    }

    static mostrarLoading(elemento) {
        elemento.innerHTML = '<div class="loading"></div>';
    }

    static mostrarErro(elemento, mensagem) {
        elemento.innerHTML = `<div class="error">${mensagem}</div>`;
    }

    static validarEmail(email) {
        const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return regex.test(email);
    }

    static validarTelefone(telefone) {
        const regex = /^\(\d{2}\) \d{5}-\d{4}$/;
        return regex.test(telefone);
    }
}

// Gerenciamento do carrinho
class CarrinhoManager {
    constructor() {
        this.carrinho = JSON.parse(localStorage.getItem('carrinho')) || [];
    }

    adicionarItem(produto, quantidade = 1) {
        const itemExistente = this.carrinho.find(item => item.id === produto.id);
        
        if (itemExistente) {
            itemExistente.quantidade += quantidade;
        } else {
            this.carrinho.push({
                id: produto.id,
                nome: produto.nome,
                preco: produto.preco,
                quantidade: quantidade,
                foto: produto.foto_principal
            });
        }
        
        this.salvar();
        this.atualizarContador();
    }

    removerItem(produtoId) {
        this.carrinho = this.carrinho.filter(item => item.id !== produtoId);
        this.salvar();
        this.atualizarContador();
    }

    atualizarQuantidade(produtoId, quantidade) {
        const item = this.carrinho.find(item => item.id === produtoId);
        if (item) {
            item.quantidade = quantidade;
            if (item.quantidade <= 0) {
                this.removerItem(produtoId);
            } else {
                this.salvar();
            }
        }
        this.atualizarContador();
    }

    limpar() {
        this.carrinho = [];
        this.salvar();
        this.atualizarContador();
    }

    getTotal() {
        return this.carrinho.reduce((total, item) => total + (item.preco * item.quantidade), 0);
    }

    getTotalItens() {
        return this.carrinho.reduce((total, item) => total + item.quantidade, 0);
    }

    salvar() {
        localStorage.setItem('carrinho', JSON.stringify(this.carrinho));
    }

    atualizarContador() {
        const contador = document.getElementById('contador-carrinho');
        if (contador) {
            const total = this.getTotalItens();
            contador.textContent = total;
            contador.style.display = total > 0 ? 'block' : 'none';
        }
    }
}

// Inicializar carrinho global
const carrinho = new CarrinhoManager();

// Inicializar quando a página carregar
document.addEventListener('DOMContentLoaded', function() {
    carrinho.atualizarContador();
});