class CheckoutManager {
    constructor() {
        this.carrinho = JSON.parse(localStorage.getItem('carrinho')) || [];
        this.frete = 5.00;
        this.init();
    }

    init() {
        this.exibirResumo();
        this.configurarEventos();
        this.calcularTotal();
    }

    exibirResumo() {
        const container = document.getElementById('resumo-produtos');
        
        if (this.carrinho.length === 0) {
            container.innerHTML = '<p class="no-data">Carrinho vazio</p>';
            return;
        }

        container.innerHTML = this.carrinho.map(item => `
            <div class="resumo-produto">
                <div class="produto-info">
                    <div class="produto-thumb">
                        <img src="http://localhost:3000/uploads/${item.foto}" 
                             alt="${item.nome}"
                             onerror="this.src='https://via.placeholder.com/40x40/4a0f57/ffffff?text=FL'">
                    </div>
                    <div>
                        <div class="produto-nome">${item.nome}</div>
                        <div class="produto-quantidade">Quantidade: ${item.quantidade}</div>
                    </div>
                </div>
                <div class="produto-preco">
                    R$ ${(item.preco * item.quantidade).toFixed(2)}
                </div>
            </div>
        `).join('');
    }

    calcularTotal() {
        const subtotal = this.carrinho.reduce((total, item) => total + (item.preco * item.quantidade), 0);
        const total = subtotal + this.frete;

        document.getElementById('subtotal').textContent = `R$ ${subtotal.toFixed(2)}`;
        document.getElementById('frete').textContent = `R$ ${this.frete.toFixed(2)}`;
        document.getElementById('total').textContent = `R$ ${total.toFixed(2)}`;

        return total;
    }

    configurarEventos() {
        // Alternar entre formas de pagamento
        document.querySelectorAll('input[name="pagamento"]').forEach(radio => {
            radio.addEventListener('change', (e) => {
                this.alternarFormaPagamento(e.target.value);
            });
        });

        // CEP - buscar endereço (exemplo simplificado)
        document.getElementById('cep').addEventListener('blur', (e) => {
            this.buscarEndereco(e.target.value);
        });
    }

    alternarFormaPagamento(forma) {
        // Esconder todos os campos de pagamento
        document.querySelectorAll('.dados-pagamento').forEach(el => {
            el.classList.add('hidden');
        });

        // Mostrar apenas os campos relevantes
        const container = document.getElementById(`dados${forma.charAt(0).toUpperCase() + forma.slice(1)}`);
        if (container) {
            container.classList.remove('hidden');
        }

        // Atualizar parcelas se for cartão
        if (forma === 'cartao') {
            this.atualizarParcelas();
        }
    }

    atualizarParcelas() {
        const total = this.calcularTotal();
        const select = document.getElementById('parcelas');
        
        select.innerHTML = '';
        for (let i = 1; i <= 12; i++) {
            const valorParcela = total / i;
            select.innerHTML += `<option value="${i}">${i}x de R$ ${valorParcela.toFixed(2)} ${i > 1 ? 'sem juros' : ''}</option>`;
        }
    }

    buscarEndereco(cep) {
        // Simulação de busca de CEP
        if (cep.length === 8) {
            // Em um sistema real, faria uma requisição para uma API de CEP
            setTimeout(() => {
                document.getElementById('endereco').value = 'Rua das Flores';
                document.getElementById('bairro').value = 'Centro';
                document.getElementById('cidade').value = 'Belo Horizonte';
                document.getElementById('estado').value = 'MG';
            }, 1000);
        }
    }

    validarFormulario() {
        const camposObrigatorios = [
            'nomeCompleto', 'cep', 'numero', 'endereco', 'bairro', 'cidade', 'estado'
        ];

        for (const campo of camposObrigatorios) {
            const elemento = document.getElementById(campo);
            if (!elemento.value.trim()) {
                this.mostrarErro(`Por favor, preencha o campo ${campo}`);
                elemento.focus();
                return false;
            }
        }

        // Validar forma de pagamento selecionada
        const formaPagamento = document.querySelector('input[name="pagamento"]:checked');
        if (!formaPagamento) {
            this.mostrarErro('Por favor, selecione uma forma de pagamento');
            return false;
        }

        // Validar campos específicos do cartão
        if (formaPagamento.value === 'cartao') {
            const camposCartao = ['numeroCartao', 'nomeCartao', 'validadeCartao', 'cvcCartao'];
            for (const campo of camposCartao) {
                const elemento = document.getElementById(campo);
                if (!elemento.value.trim()) {
                    this.mostrarErro(`Por favor, preencha o campo do cartão: ${campo}`);
                    elemento.focus();
                    return false;
                }
            }
        }

        return true;
    }

    async finalizarPedido() {
        if (!this.validarFormulario()) {
            return;
        }

        if (this.carrinho.length === 0) {
            this.mostrarErro('Carrinho vazio');
            return;
        }

        const button = document.querySelector('.button.primary');
        const originalText = button.innerHTML;
        button.innerHTML = '<div class="loading"></div> Processando...';
        button.disabled = true;

        try {
            const dadosPedido = {
                cliente_nome: document.getElementById('nomeCompleto').value,
                cliente_telefone: document.getElementById('telefone')?.value || '',
                cliente_endereco: this.montarEndereco(),
                produtos: this.carrinho,
                total: this.calcularTotal(),
                forma_pagamento: document.querySelector('input[name="pagamento"]:checked').value,
                mensagem_cartao: document.getElementById('mensagemCartao').value
            };

            const response = await fetch('http://localhost:3000/api/pedidos', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(dadosPedido)
            });

            const result = await response.json();

            if (result.success) {
                this.mostrarSucesso('Pedido realizado com sucesso!');
                
                // Limpar carrinho
                localStorage.removeItem('carrinho');
                this.carrinho = [];
                
                // Redirecionar para página de sucesso ou usuário
                setTimeout(() => {
                    window.location.href = 'usuario.html';
                }, 2000);
            } else {
                throw new Error(result.error || 'Erro ao realizar pedido');
            }
        } catch (error) {
            console.error('Erro:', error);
            this.mostrarErro('Erro ao realizar pedido: ' + error.message);
        } finally {
            button.innerHTML = originalText;
            button.disabled = false;
        }
    }

    montarEndereco() {
        return `${document.getElementById('endereco').value}, ${document.getElementById('numero').value} - ${document.getElementById('bairro').value}, ${document.getElementById('cidade').value} - ${document.getElementById('estado').value}`;
    }

    mostrarErro(mensagem) {
        this.mostrarNotificacao(mensagem, 'error');
    }

    mostrarSucesso(mensagem) {
        this.mostrarNotificacao(mensagem, 'success');
    }

    mostrarNotificacao(mensagem, tipo = 'info') {
        const notificacao = document.createElement('div');
        notificacao.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            background: ${tipo === 'success' ? '#6aa84f' : tipo === 'error' ? '#e74c3c' : '#3498db'};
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
        }, 5000);
    }
}

// Função global para finalizar pedido
function finalizarPedido() {
    if (window.checkoutManager) {
        window.checkoutManager.finalizarPedido();
    }
}

// Inicializar quando a página carregar
const checkoutManager = new CheckoutManager();
window.checkoutManager = checkoutManager;