import express from 'express';
import session from 'express-session';
import cookieParser from 'cookie-parser';

const host = '0.0.0.0'; // Todas interfaces de rede possam acessar a nossa aplicação
const porta = 3000; // Aplicação identificada pelo número 3000

const app = express();
app.use(cookieParser());
var listaJogadores = [];

app.use(express.urlencoded({extended: true}));

// A sessão deverá ser parametrizada (escolher comportamento desejado para a sessão).
app.use(session({
    secret: 'secreto',
    resave: true, // a cada requisição a sessão será salva, mesmo que não tenha sido modificada.
    saveUninitialized: true, // sessões não iniciadas (sem dados) também serão salvas no armazenamento da sessão.
    cookie: {
        secure: false, // false para desenvolvimento (HTTP), true para produção (HTTPS).
        httpOnly: true, // impede que o cookie seja acessível via JavaScript no navegador, aumentando a segurança contra ataques de cross-site scripting (XSS).  
        maxAge: 1000 * 60 * 15 // 15 minutos (tempo de vida do cookie).
    }
}));

app.get('/', estaLogado, (req, res) => {
    res.write(`
        <html lang="pt-br">
            <head>
                <meta charset="UTF-8">
                <title>Menu</title>
                <link href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.8/dist/css/bootstrap.min.css" rel="stylesheet" integrity="sha384-sRIl4kxILFvY47J16cr9ZwB07vP4J8+LH7qKQnuqkuIAvNWLzeN8tE5YBujZqJLB" crossorigin="anonymous">
            </head>
            <body>`);
    
    res.write(`
            <nav class="navbar navbar-expand-lg bg-body-tertiary">
                <div class="container-fluid">
                    <a class="navbar-brand" href="/">Menu</a>
                    <button class="navbar-toggler" type="button" data-bs-toggle="collapse" data-bs-target="#navbarSupportedContent" aria-controls="navbarSupportedContent" aria-expanded="false" aria-label="Toggle navigation">
                        <span class="navbar-toggler-icon"></span>
                    </button>
                    <div class="collapse navbar-collapse" id="navbarSupportedContent">
                        <ul class="navbar-nav me-auto mb-2 mb-lg-0">
                            <li class="nav-item">
                                <a class="nav-link active" aria-current="page" href="#">Home</a>
                            </li>
                            
                            <li class="nav-item dropdown">
                                <a class="nav-link dropdown-toggle" href="#" role="button" data-bs-toggle="dropdown" aria-expanded="false">
                                    Cadastro
                                </a>
                            <ul class="dropdown-menu">
                                <li><a class="dropdown-item" href="/jogador">Cadastrar Jogador</a></li>
                                <li><hr class="dropdown-divider"></li>
                                <li><a class= "dropdown-item" href="/listaJogadores">Lista de Jogadores</a></li>
                            </ul>
                            </li>
                            <li class="nav-item">
                                <a class="nav-link" href="/logout">Logout</a>
                            </li>
                        </ul>
                    <form class="d-flex" role="search">
                        <input class="form-control me-2" type="search" placeholder="Pesquisar" aria-label="Pesquisar"/>
                        <button class="btn btn-outline-success" type="submit">Pesquisar</button>
                    </form>
                    </div>
                </div>
            </nav>`
        );
    
    res.write(`
            </body>
            <script src="https://cdn.jsdelivr.net/npm/bootstrap@5.3.8/dist/js/bootstrap.bundle.min.js" integrity="sha384-FKyoEForCGlyvwx9Hj09JcYn3nv7wiPVlz7YYwJrWVcXK/BmnVDxM+D2scQbITxI" crossorigin="anonymous"></script>
        </html>
    `);
    res.end();
});

// Diferentemente do método GET, que exigia do usuário a passagem de parâmetros por meio da url
// Iremos nesta aula utilizar o método POST.
// O método cria um novo recurso no servidor (um registro, uma imagem, um comentário, etc)


// Poder enviar dados de um jogador usando um formulário HTML
// A aplicação deverá entregar ou oferecer tal formulário HTML
app.get("/jogador", estaLogado, (requisicao, resposta) => {
    // Retornar uma página contendo um formulário HTML
    resposta.write(`
        <html lang="pt-br">
            <head>
                <meta charset="UTF-8">
                <title>Formulário de cadastro de Jogador</title>
                <link href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.8/dist/css/bootstrap.min.css" rel="stylesheet" integrity="sha384-sRIl4kxILFvY47J16cr9ZwB07vP4J8+LH7qKQnuqkuIAvNWLzeN8tE5YBujZqJLB" crossorigin="anonymous">
            </head>
            <body>
                <div class="container mt-5">
                    <form method="POST" action="/jogador" class="row gy-2 gx-3 align-items-center border p-3">
                        <legend>
                            <h3>Cadastro de Jogadores</h3>
                        </legend>

                        <div class="row">
                            <label class="colFormLabel" for="nome">Nome do Jogador</label>
                            <input type="text" class="form-control" id="nome" name="nome">
                        </div>
                        <div class="row">
                            <label class="colFormLabel" for="apelido">Nickname</label>
                            <input type="text" class="form-control" id="apelido" name="apelido">
                        </div>
                        <div class="row">
                            <label class="colFormLabel" for="apelido">Nível do jogador</label>
                            <select class="form-select mb-3" aria-label="seleção de nível do jogador" id="nivel" name="nivel">
                                <option value="" selected>Selecione o nível do jogador</option>
                                <option value="iniciante">Iniciante</option>
                                <option value="experiente">Experiente</option>
                                <option value="expert">Expert</option>
                            </select>
                        </div>
                        
                        <div class="row">
                            <button type="submit" class="btn btn-primary">Cadastrar Jogador</button>
                        </div>
                        </form>
                </div>
            </body>
            <script src="https://cdn.jsdelivr.net/npm/bootstrap@5.3.8/dist/js/bootstrap.bundle.min.js" integrity="sha384-FKyoEForCGlyvwx9Hj09JcYn3nv7wiPVlz7YYwJrWVcXK/BmnVDxM+D2scQbITxI" crossorigin="anonymous"></script>
        </html>
    `);
    resposta.end();
})

// Espera por dados de um formulário html
app.post("/jogador", estaLogado, (requisicao, resposta) => {
    // Deve adicionar um novo jogador, criando um  novo estado da aplicação.
    // Usando o método POST o formulário html envia os seus dados no corpo da requisição

    const nome = requisicao.body.nome;
    const apelido = requisicao.body.apelido;
    const nivel = requisicao.body.nivel;

    // Impedir que um jogador "vazio" seja adicionado à lista.

    if(!nome || !apelido || !nivel) {
        // Mostrar novamente o formulário para o usuário exibindo mensagens de validação.

        let html = `
        <html lang="pt-br">
            <head>
                <meta charset="UTF-8">
                <title>Formulário de cadastro de Jogador</title>
                <link href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.8/dist/css/bootstrap.min.css" rel="stylesheet" integrity="sha384-sRIl4kxILFvY47J16cr9ZwB07vP4J8+LH7qKQnuqkuIAvNWLzeN8tE5YBujZqJLB" crossorigin="anonymous">
            </head>
            <body>
                <div class="container mt-5">
                    <form method="POST" action="/jogador" class="row gy-2 gx-3 align-items-center border p-3">
                        <legend>
                            <h3>Cadastro de Jogadores</h3>
                        </legend>

                        <div class="row">
                            <label class="colFormLabel" for="nome">Nome do Jogador</label>
                            <input type="text" class="form-control" id="nome" name="nome" value = "${nome || ''}"> `;
                            if(!nome) {
                                html += `
                                <div class="alert alert-danger mt-2" role="alert">
                                    O nome do jogador é obrigatório!
                                </div>
                                `;
                            }
                            html += `
                        </div>
                        <div class="row">
                            <label class="colFormLabel" for="apelido">Nickname</label>
                            <input type="text" class="form-control" id="apelido" name="apelido" value = "${apelido || ''}">`;
                            if(!apelido) {
                                html += `
                                <div class="alert alert-danger mt-2" role="alert">
                                    O nickname do jogador é obrigatório!
                                </div>
                                `;
                            }
                            html += `
                        </div>
                        <div class="row">
                            <label class="colFormLabel" for="apelido">Nível do jogador</label>
                            <select class="form-select mb-3" aria-label="seleção de nível do jogador" id="nivel" name="nivel">`;
                            if(nivel) {
                                html += `
                                <option value="" selected>Selecione o nível do jogador</option>
                                `;
                            } else {
                                html += `
                                <option value="">Selecione o nível do jogador</option>
                                `;
                            }
                            if(nivel == "iniciante") {
                                html += `
                                <option value="iniciante" selected>Iniciante</option>
                                `;
                            } else {
                                html += `
                                <option value="iniciante">Iniciante</option>
                                `;
                            }
                            if(nivel == "experiente") {
                                html += `
                                <option value="experiente" selected>Experiente</option>
                                `;
                            } else {
                                html += `
                                <option value="experiente">Experiente</option>
                                `;
                            }
                            if(nivel == "expert") {
                                html += `
                                <option value="expert" selected>Expert</option>
                                `;
                            } else {
                                html += `
                                <option value="expert">Expert</option>
                                `;
                            }
                            html += `
                                <option value="iniciante">Iniciante</option>
                                <option value="experiente">Experiente</option>
                                <option value="expert">Expert</option>
                            </select>`;
                            if(!nivel) {
                                html += `
                                <div class="alert alert-danger mt-2" role="alert">
                                    O nível do jogador é obrigatório!
                                </div>
                                `;
                            }
                            html += `
                        </div>

                        <div class="row">
                            <button type="submit" class="btn btn-primary">Cadastrar Jogador</button>
                        </div>
                        </form>
                </div>
            </body>
            <script src="https://cdn.jsdelivr.net/npm/bootstrap@5.3.8/dist/js/bootstrap.bundle.min.js" integrity="sha384-FKyoEForCGlyvwx9Hj09JcYn3nv7wiPVlz7YYwJrWVcXK/BmnVDxM+D2scQbITxI" crossorigin="anonymous"></script>
        </html>`;
        resposta.write(html);
        resposta.end();
    } else {
        listaJogadores.push({
            "nome": nome,
            "apelido": apelido,
            "nivel": nivel
            }
        );
        resposta.redirect("/listaJogadores");
    }
});

app.get("/listaJogadores", estaLogado, (requisicao, resposta) => {
    resposta.write(`
        <html lang="pt-br">
            <head>
                <meta charset="UTF-8">
                <title>Formulário de cadastro de Jogador</title>
                <link href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.8/dist/css/bootstrap.min.css" rel="stylesheet" integrity="sha384-sRIl4kxILFvY47J16cr9ZwB07vP4J8+LH7qKQnuqkuIAvNWLzeN8tE5YBujZqJLB" crossorigin="anonymous">
            </head>
            <body>
                <div class="container mt-5">
                    <table class="table table-striped table-hover">
                        <thead>
                            <tr>
                                <th scope="col">Id</th>
                                <th scope="col">Nome</th>
                                <th scope="col">Apelido</th>
                                <th scope="col">Nível</th>
                            </tr>
                        </thead>
                        <tbody>
    `);
    for(let i = 0; i < listaJogadores.length; i++) {
        const jogador = listaJogadores[i];
        resposta.write(`
            <tr>
                <td>${i+1}</td>
                <td>${jogador.nome}</td>
                <td>${jogador.apelido}</td>
                <td>${jogador.nivel}</td>
            </tr>
        `);
    }
    resposta.write(`    </tbody>
                    </table>
                    <a href="/jogador" class="btn btn-primary">Continuar cadastrando...</a>
                </div>
            </body>
            <script src="https://cdn.jsdelivr.net/npm/bootstrap@5.3.8/dist/js/bootstrap.bundle.min.js" integrity="sha384-FKyoEForCGlyvwx9Hj09JcYn3nv7wiPVlz7YYwJrWVcXK/BmnVDxM+D2scQbITxI" crossorigin="anonymous"></script>
        </html>`);

    resposta.end();
});

app.get("/login", (requisicao, resposta) => {

    const ultimoAcesso = requisicao.cookies?.ultimoAcesso || "Nunca acessado!";

    resposta.write(`
        <html lang="pt-br">
            <head>
                <meta charset="UTF-8">
                <title>Login</title>
                <link href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.8/dist/css/bootstrap.min.css" rel="stylesheet" integrity="sha384-sRIl4kxILFvY47J16cr9ZwB07vP4J8+LH7qKQnuqkuIAvNWLzeN8tE5YBujZqJLB" crossorigin="anonymous">
            </head>
            <body>
                <div class="container mt-5">
                    <h2>Login</h2>
                    <form action="/login" method="POST">
                        <div class="mb-3">
                            <label for="username" class="form-label">Nome de usuário</label>
                            <input type="text" class="form-control" id="username" name="username">
                        </div>
                        <div class="mb-3">
                            <label for="password" class="form-label">Senha</label>
                            <input type="password" class="form-control" id="password" name="password">
                        </div>
                        <button type="submit" class="btn btn-primary">Entrar</button>`);
                        resposta.write(`
                        <div class="mt-3">
                            <p>Último acesso: ${ultimoAcesso}</p>
                        </div>`);
                        resposta.write(`
                    </form>
                </div>
            </body>
            <script src="https://cdn.jsdelivr.net/npm/bootstrap@5.3.8/dist/js/bootstrap.bundle.min.js" integrity="sha384-FKyoEForCGlyvwx9Hj09JcYn3nv7wiPVlz7YYwJrWVcXK/BmnVDxM+D2scQbITxI" crossorigin="anonymous"></script>
        </html>`
    );
    resposta.end();
});

app.post("/login", (requisicao, resposta) => {
    const username = requisicao.body.username;
    const password = requisicao.body.password;

    if(username === "admin" && password === "admin") {
        requisicao.session.logado = true; // Armazenar o estado de autenticação do usuário na sessão.

        // Adicionar um cookie atualizando os dados de último acesso do usuário.

        const dataUltimoAcesso = new Date();

        resposta.cookie("ultimoAcesso", dataUltimoAcesso.toLocaleString(), {
            maxAge: 1000 * 60 * 60 * 24 * 30, // 30 dias
            httpOnly: true // O cookie não pode ser acessado via JavaScript no navegador, aumentando a segurança contra ataques de cross-site scripting (XSS).
        });

        resposta.redirect("/");
    } else {
        resposta.redirect("/login");
    }
});

app.get("/logout", (requisicao, resposta) => {
    requisicao.session.destroy();
    resposta.redirect("/login");
});


// Middleware de autenticação

function estaLogado(requisicao, resposta, proximo) {
    if(requisicao.session?.logado) {
        proximo();
    } else {
        resposta.redirect("/login");
    }
}

app.listen(porta, host, () => {
    console.log(`Servidor rodando em http://${host}:${porta}`);
});