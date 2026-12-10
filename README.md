# GGsaude

Diário de alimentação e treino com progressão de RPG. A aplicação publicada usa a identidade do ChatGPT e o banco D1 do Sites.

## Desenvolvimento local

Requer Node.js 24 ou posterior. Execute `npm run dev` nesta pasta e abra `http://127.0.0.1:4173/`. O servidor local cria uma identidade de desenvolvimento e usa SQLite em memória. Defina `GGSAUDE_DEV_DB` como o caminho de um arquivo SQLite local para preservar dados entre reinícios.

`npm run check` verifica regras de XP, sessões e isolamento de contas. `npm run build` gera o Worker em `dist/server/index.js`. O esquema do banco está em `drizzle/`.

## Regras do diário

- As missões seguem o horário de Brasília. A semana começa na segunda-feira.
- O diário alimentar aceita dados manuais. Valores aproximados recebem o símbolo ≈ e macronutrientes ausentes são tratados como desconhecidos.
- O gasto calórico ativo usa peso, tipo de treino e tempo ativo. A faixa é derivada dos valores de intensidade do [Compêndio de Atividades Físicas de 2024](https://pacompendium.com/conditioning-exercise/) e pode divergir do gasto individual.
- O servidor limita XP por refeição e por dia de treino, usa o próprio relógio e evita recompensas repetidas. As atividades continuam sendo autodeclaradas.

