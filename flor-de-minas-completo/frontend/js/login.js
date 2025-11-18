class LoginManager {
    constructor() {
        this.modoAdmin = window.location.search.includes('admin=true');
        this.init();
    }

    init() {
        this.configurarEventos();
        
        if (this.modoAdmin) {
            this.configurarModoAdmin();
        }
    }

    configurarModoAdmin() {
        document.querySelector('h2').textContent = 'ACESSO ADMINISTRATIVO';
        document.querySelector('.criar-conta').classList.add('hidden');
        document.querySelector('.google-btn').classList.add('hidden');
    }

    configurarEventos() {
        const form = document.getElementById('loginForm');
        const emailField = document.getElementById('email');
        const senhaField = document.getElementById('senhaField');
        const continuarBtn = form.querySelector('button[type="submit"]');

        form.addEventListener('submit', (e) => {
            e.preventDefault();
            this.handleLogin();
        });

        // No modo admin, mostrar campo de senha diretamente
        if (this.modoAdmin) {
            senhaField.classList.remove('hidden');
            continuarBtn.textContent = 'ENTRAR';
        }
    }

    async handleLogin() {
        const email = document.getElementById('email').value;
        const senha = document.getElementById('senha').value;

        if (this.modoAdmin) {
            await this.loginAdmin(email, senha);
        } else {
            // Lógica para login de usuário comum
            this.loginUsuario(email);
        }
    }

    async loginAdmin(usuario, senha) {
        try {
            const response = await fetch('http://localhost:3000/api/admin/login', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ usuario, senha })
            });

            const result = await response.json();

            if (result.success) {
                sessionStorage.setItem('adminLoggedIn', 'true');
                window.location.href = 'admin.html';
            } else {
                this.mostrarErro(result.error || 'Erro no login');
            }
        } catch (error) {
            console.error('Erro:', error);
            this.mostrarErro('Erro ao conectar com o servidor');
        }
    }

    loginUsuario(email) {
        // Para usuários comuns, podemos usar um sistema mais simples
        // ou integrar com OAuth posteriormente
        if (!email) {
            this.mostrarErro('Por favor, insira um e-mail ou telefone');
            return;
        }

        // Simular login bem-sucedido
        sessionStorage.setItem('usuarioLogado', 'true');
        sessionStorage.setItem('usuarioEmail', email);
        window.location.href = 'usuario.html';
    }

    mostrarErro(mensagem) {
        // Remover erros anteriores
        const erroAnterior = document.querySelector('.error-message');
        if (erroAnterior) {
            erroAnterior.remove();
        }

        const erroDiv = document.createElement('div');
        erroDiv.className = 'error-message';
        erroDiv.style.cssText = `
            color: #e74c3c;
            background: #fdf2f2;
            border: 1px solid #f5b7b1;
            padding: 10px;
            border-radius: 6px;
            margin-bottom: 15px;
            font-size: 14px;
        `;
        erroDiv.textContent = mensagem;

        const form = document.getElementById('loginForm');
        form.insertBefore(erroDiv, form.firstChild);
    }
}

// Inicializar quando a página carregar
const loginManager = new LoginManager();