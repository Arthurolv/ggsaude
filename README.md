# GGsaude

Diário de treinos e alimentação com progressão de RPG medieval. As fichas combinam as preferências do jogador com um catálogo de exercícios. A espada acompanha a sequência de treinos e o personagem evolui com XP.

## Desenvolvimento local

Requer Node.js 24 ou posterior e npm. Execute os comandos na pasta do projeto.

```sh
npm ci
npm run dev
```

Abra [GGsaude local](http://127.0.0.1:4173/). O servidor usa SQLite em memória. Para manter os dados entre reinícios, informe um arquivo SQLite em `GGSAUDE_DEV_DB`. `GGSAUDE_PORT` permite usar outra porta local.

```powershell
$env:GGSAUDE_DEV_DB = Join-Path $env:TEMP "ggsaude-revisao.sqlite"
npm run dev
```

Em outro terminal, execute os testes e verifique o build.

```sh
npm run check
npm run build
```

O build gera o Worker em `dist/server/index.js` e copia o manifesto e as migrações para `dist/`.

## Fluxos principais

- **Treinos → Sugestões personalizadas.** Escolha objetivo, experiência, dias, tempo, equipamentos e prioridades. Indique movimentos ou exercícios que deseja evitar. Revise a divisão semanal, confira séries, descanso e alternativas, e salve a ficha.
- **Treinos → Minha ficha.** Abra o dia planejado, inicie uma sessão e registre as séries realizadas com repetições e carga, ou duração quando aplicável. A demonstração e as instruções podem ser consultadas durante a sessão. A ficha completa exige o registro dos exercícios e das séries previstos.
- **Calendário e evolução.** Consulte semanas ou meses e diferencie dias planejados, pendentes, concluídos, livres e perdidos. A espada muda de estágio com a sequência atual. Evolução reúne o recorde, as sequências anteriores e as medidas registradas voluntariamente.
- **Livro de missões.** Filtre por categoria ou estado e acompanhe o Guardião da Semana, desafios de 7, 14 e 30 dias, metas de evolução e recuperação.
- **Inventário e forja.** Equipe armaduras, elmos e escudos conforme o nível. Use moedas virtuais do jogo para adquirir acabamentos e efeitos da espada. A carteira mantém o registro das transações.

As recomendações usam um catálogo e regras locais. As referências de treino são o [posicionamento do ACSM sobre treino de resistência](https://pubmed.ncbi.nlm.nih.gov/41843416/) e as [orientações de técnica da Mayo Clinic](https://www.mayoclinic.org/healthy-lifestyle/fitness/in-depth/weight-training/art-20045842).

## Datas, histórico e progressão

As contas novas registram o fuso horário do navegador. As anteriores usam o padrão `America/Sao_Paulo`. A semana começa na segunda-feira. A primeira seleção de dias planejados vale no mesmo dia. Edições posteriores passam a valer no dia seguinte e preservam o planejamento anterior.

Cada dia planejado conta uma vez na sequência com uma sessão concluída de pelo menos cinco minutos ativos e um exercício registrado. O check-in de recuperação do dia registra a escolha de descanso para o RPG. Dias livres preservam a sequência. Um dia planejado sem treino válido encerra a sequência ao terminar o dia local. O recorde, o XP, o nível e os itens já obtidos permanecem. Os estágios visuais e seus marcos ficam em `web/progression.js`.

O servidor valida os registros e concede XP uma vez por objetivo. O prêmio base de treino exige pelo menos cinco minutos ativos em uma sessão concluída. XP mede a progressão no jogo. Os resultados físicos ficam no histórico de treinos e de medidas. No diário alimentar, valores aproximados recebem o símbolo ≈ e macronutrientes ausentes ficam como desconhecidos. A estimativa de gasto calórico ativo usa o [Compêndio de Atividades Físicas de 2024](https://pacompendium.com/conditioning-exercise/).

## Dados e autenticação

O Worker usa Cloudflare D1. O desenvolvimento local executa as migrações existentes de `drizzle/` no SQLite. Fichas, séries, agenda, missões, medidas e inventário ampliam o estado JSON da conta na tabela `players`. Esta atualização usa o esquema SQL existente e mantém os estados anteriores compatíveis.

A API resolve a conta pela sessão, valida a origem das alterações e aplica os registros ao estado do próprio jogador. O controle de revisão protege atualizações concorrentes e as chaves de ação e de recompensa evitam duplicações. A autenticação usa Argon2id para senhas, cookies de sessão HttpOnly e um código de recuperação de uso único.

O e-mail identifica a conta. Guarde o código exibido no cadastro. Ao redefinir a senha, a GGsaude encerra as sessões anteriores e emite um novo código. Quem usava a versão com login do ChatGPT pode vincular o diário na tela de criação do personagem, antes de criar outro personagem.

## Mídia e arte

Cada demonstração é referenciada pelo identificador do catálogo em `web/exercises.js`. Os arquivos locais ficam em `web/media/` e são entregues com cache. O catálogo e o [inventário de mídia](EXERCISE-MEDIA.md) registram autores, fontes e licenças. Exercícios sem fotografia exibem um espaço reservado e as informações do catálogo quando disponíveis.

A espada evolutiva, a armadura, o elmo e o escudo são pixel art original renderizada em Canvas por `web/flame.js` e `web/sprite.js`.

## Roteiro de revisão local

1. Crie uma conta local. Gere uma ficha de acordo com o equipamento disponível, confira as imagens e orientações dos exercícios, abra os dias sugeridos e salve.
2. Abra a ficha salva e consulte a demonstração de um exercício. Troque por uma alternativa, confira a nova referência e inicie a sessão. Registre séries e recarregue a página para confirmar a persistência.
3. Finalize a sessão, consulte a semana e o mês no calendário e reveja a atualização da sequência, do Livro de missões e do histórico de XP. Use `npm run check` para os cenários com datas controladas, reenvio de pedidos e concorrência.
4. Confira os equipamentos, os visuais da espada, a carteira e o histórico de medidas. Verifique também a versão móvel e um exercício sem imagem.
