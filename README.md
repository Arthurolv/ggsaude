# GGsaude

Diário de alimentação e treino com progressão de RPG. O site usa o banco D1 e tem cadastro e login por e-mail e senha.

## Desenvolvimento local

Use Node.js 24 ou posterior. Nesta pasta, execute `npm ci` e `npm run dev`. Abra `http://127.0.0.1:4173/`. A versão local usa SQLite em memória. Defina `GGSAUDE_DEV_DB` como o caminho de um arquivo SQLite local para preservar dados entre reinícios.

`npm run check` verifica o diário e a autenticação. `npm run build` gera o Worker em `dist/server/index.js`. As migrações estão em `drizzle/`.

## Contas

O e-mail funciona como identificador da conta. No cadastro, guarde o código de recuperação exibido pela GGsaude. Para redefinir a senha, use o e-mail e esse código. A redefinição encerra as sessões anteriores e emite um novo código.

Quem já usava a versão com login do ChatGPT pode vincular o diário anterior na tela de criação do personagem. A vinculação exige entrar na conta anterior e deve ser feita antes de criar um personagem na conta nova.

## Regras do diário

- As missões seguem o horário de Brasília. A semana começa na segunda-feira.
- O diário alimentar aceita dados manuais. Valores aproximados recebem o símbolo ≈ e macronutrientes ausentes são tratados como desconhecidos.
- O gasto calórico ativo usa peso, tipo de treino e tempo ativo. A faixa é derivada dos valores de intensidade do [Compêndio de Atividades Físicas de 2024](https://pacompendium.com/conditioning-exercise/) e pode divergir do gasto individual.
- O servidor limita XP por refeição e por dia de treino, usa o próprio relógio e evita recompensas repetidas. As atividades continuam sendo autodeclaradas.

