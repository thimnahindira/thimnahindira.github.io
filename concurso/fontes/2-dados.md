@@ bd1
Banco de dados transacional registra **o que está acontecendo** (OLTP: muitas operações pequenas). Ambiente analítico responde **o que aconteceu e por quê** (OLAP: poucas consultas, enormes). Toda esta matéria nasce dessa separação.
## A evolução das arquiteturas
1. **Data warehouse**: junta dados de vários sistemas já limpos e modelados. Confiável, porém rígido: só aceita dado estruturado e o esquema vem antes (*schema-on-write*).
2. **Data lake**: guarda tudo em estado bruto e barato, inclusive texto e imagem. O esquema é definido na leitura. Flexível, porém vira pântano sem catálogo e dono.
3. **Lakehouse**: põe sobre os arquivos do lake uma camada de tabela (Delta, Iceberg, Hudi) com transações ACID, versão e controle de esquema. Uma só cópia para BI e ciência de dados.
4. **Data mesh**: muda **quem é responsável**. Cada domínio publica seus dados como produto, sobre plataforma comum e regras federadas.
**Data fabric** é outra coisa: camada que integra fontes com automação e metadados ativos.
## Inmon e Kimball
**Inmon** (de cima para baixo): primeiro o DW corporativo normalizado, depois os marts. **Kimball** (de baixo para cima): marts dimensionais por processo, unidos por **dimensões conformadas**.
## Camadas do lake
**Bronze** (bruto, como chegou) → **prata** (limpo, padronizado) → **ouro** (pronto para consumo). Guardar o bronze permite reprocessar quando uma regra muda.
## Metadados
São os dados sobre os dados. **Catálogo** ajuda a encontrar; **dicionário** define campos; **linhagem** mostra de onde veio e por onde passou. Se um indicador do painel está errado, a linhagem diz onde procurar.
**Dados mestres** (cadastro de instituição, cliente) são compartilhados por vários sistemas. **Dados de referência** são listas estáveis, como códigos de país.
? Uma área reclama que o time central de dados demora meses. A solução é trocar o DW por um lake?
= O problema é organizacional: o gargalo é a centralização. Data mesh ataca isso; trocar tecnologia, sozinho, não.
> [O que é um data lake (Red Hat)](https://www.redhat.com/pt-br/topics/data-storage/what-is-a-data-lake) 12
> [Arquitetura de data mesh (AWS Brasil)](https://aws.amazon.com/pt/blogs/aws-brasil/arquitetura-de-data-mesh-com-aws-lake-formation-e-aws-glue) 15
@@ bd2
Três níveis de modelo: **conceitual** (entidades e relações, sem tecnologia), **lógico** (tabelas, chaves) e **físico** (tipos, índices, partições).
## Elementos do MER
Entidade, atributo (simples, composto, **multivalorado**, derivado) e relacionamento, com cardinalidade mínima e máxima. “Um banco tem 1 ou mais agências; cada agência pertence a exatamente 1 banco”: (1,N) e (1,1).
**Conversão em tabelas**: 1:N põe a chave estrangeira **no lado N**. N:N cria tabela. Atributo multivalorado também vira tabela.
**Chaves**: candidata (qualquer mínima que identifica), primária (a escolhida), alternativa (as não escolhidas), estrangeira, substituta (artificial). **Integridade referencial**: a estrangeira aponta para algo existente ou é nula.
## Normalização passo a passo
Tabela ruim: `OPERACAO(cod_banco, cod_produto, nome_banco, nome_produto, valor, uf, regiao)`, com chave (cod_banco, cod_produto).
1. **1FN**: todos os campos são atômicos. Se houvesse “telefones” com vários valores, sairia para outra tabela.
2. **2FN**: *nome_banco* depende só de cod_banco, e *nome_produto* só de cod_produto. São dependências **parciais**. Criamos BANCO e PRODUTO.
3. **3FN**: *uf* depende de cod_banco e foi para BANCO. Lá, *regiao* depende de *uf*, que não é chave: dependência **transitiva**. Criamos UF(uf, regiao).
Resultado: OPERACAO(cod_banco, cod_produto, valor), BANCO(cod_banco, nome_banco, uf), PRODUTO, UF.
**FNBC** só difere da 3FN quando há chaves candidatas compostas que se sobrepõem.
## Por que normalizar (e por que não)
Evita anomalias de **inserção, atualização e exclusão** e reduz redundância. O preço são mais junções. Por isso o ambiente analítico **desnormaliza** de propósito.
## Dependência funcional
X → Y significa: para cada X há um só Y. Para achar a chave, calcule o **fecho**: com R(A,B,C,D), A→B e B→C, o fecho de A é {A,B,C}. Falta D, então a chave é **AD**.
? Tabela com chave simples e valores atômicos está em qual forma, no mínimo?
= 2FN. Sem chave composta não existe dependência parcial.
> [Normalização de banco de dados (Alura)](https://www.alura.com.br/artigos/normalizacao-banco-de-dados-estrutura) 12
> [Normalização com exemplos em SQL (DataCamp)](https://www.datacamp.com/pt/tutorial/normalization-in-dbms) 15
@@ bd3
Modelagem dimensional responde perguntas de negócio na forma **“medida por dimensões”**: saldo *por* banco, *por* mês, *por* modalidade.
## Projeto em 4 passos (Kimball)
1. Escolha o **processo** (concessão de crédito).
2. Defina o **grão**: o que é **uma linha** do fato? “Um contrato por dia” é diferente de “total por banco e mês”.
3. Escolha as **dimensões** (tempo, instituição, produto, região).
4. Escolha as **medidas** (valor, quantidade).
Grão mais fino responde mais perguntas e ocupa mais espaço. Nunca misture grãos em uma mesma tabela.
## Tipos de fato
- **Transacional**: uma linha por evento.
- **Instantâneo periódico**: uma foto por período (saldo no fim do mês).
- **Instantâneo acumulado**: uma linha por processo, atualizada nas etapas (pedido, análise, liberação).
- **Sem medida** (*factless*): só registra que ocorreu, como presença em aula.
## Tipos de dimensão
**Conformada** (compartilhada por vários fatos), **degenerada** (chave sem tabela, como número da nota), **de papéis múltiplos** (data usada como emissão e vencimento), **lixo** (*junk*, junta indicadores soltos).
## Dimensão que muda: exemplo
O banco X mudou de “médio” para “grande” em março.
- **Tipo 1**: troca o valor. O relatório de janeiro passa a dizer “grande”. Histórico perdido.
- **Tipo 2**: fecha a linha antiga (vigência até março) e cria outra com **nova chave substituta**. Janeiro continua “médio”.
- **Tipo 3**: coluna *porte_anterior*. Guarda só uma mudança.
Se a pergunta diz “preservar o histórico completo”, é tipo 2.
## OLAP
Cubo é a visão por várias dimensões. **MOLAP** pré-calcula (rápido, ocupa), **ROLAP** consulta o relacional (escala), **HOLAP** mistura. De ano para mês é *drill-down*; de cidade para país é *roll-up*.
? Somar o saldo diário de uma conta nos 30 dias do mês faz sentido?
= Não. Saldo é semiaditivo: soma entre contas, mas não no tempo. Use média ou o último dia.
> [Esquema em estrela (Microsoft Learn)](https://learn.microsoft.com/pt-br/power-bi/guidance/star-schema) 20
@@ bd4
## Transação: o exemplo da transferência
Tirar 100 de A e pôr em B são dois comandos que precisam valer juntos.
- **Atomicidade**: caiu no meio, desfaz tudo (*rollback*).
- **Consistência**: as regras do banco continuam válidas.
- **Isolamento**: quem consulta não vê o dinheiro sumido.
- **Durabilidade**: confirmado (*commit*), sobrevive à queda de energia.
## Anomalias e níveis
- **Leitura suja**: vi dado que ainda não foi confirmado.
- **Leitura não repetível**: li a mesma linha duas vezes e o valor **mudou**.
- **Fantasma**: repeti a consulta e apareceram **linhas novas**.
| Nível | Suja | Não repetível | Fantasma |
| Read uncommitted | possível | possível | possível |
| Read committed | não | possível | possível |
| Repeatable read | não | não | possível |
| Serializable | não | não | não |
Mais isolamento custa concorrência. **Deadlock**: A espera B e B espera A; o banco cancela uma.
**Duas fases**: *two-phase locking* (2PL) controla concorrência; *two-phase commit* (2PC) coordena transação **distribuída**. Nomes parecidos, assuntos diferentes.
## Índices
Índice é como o do livro: acha rápido, mas precisa ser mantido a cada escrita. Em índice composto (uf, data), a consulta só por *data* **não aproveita bem**, porque a primeira coluna não foi filtrada. Função na coluna (`WHERE YEAR(data)=2026`) costuma impedir o uso; prefira intervalo de datas.
**Clusterizado** define a ordem física: só um por tabela. **Particionar** divide a tabela em pedaços para ler só o necessário. **Shard** distribui os pedaços por servidores.
## NoSQL: escolha pelo acesso
| Necessidade | Tipo |
| Sessão ou cache por chave | chave-valor |
| Documento com campos variáveis | documento |
| Escrita massiva, séries de eventos | família de colunas |
| Relações entre pessoas e empresas | grafo |
| Busca por significado | vetorial |
## CAP, sem mito
Não é “escolha 2 de 3” o tempo todo. A escolha aparece **quando a rede se parte**: recusar resposta para não errar (CP) ou responder talvez desatualizado (AP).
? Pagamento e contador de curtidas pedem a mesma escolha?
= Não. Pagamento prefere consistência. Curtida tolera consistência eventual.
> [Banco de dados ACID (freeCodeCamp)](https://www.freecodecamp.org/portuguese/news/bancos-de-dados-acid-atomicidade-consistencia-isolamento-e-durabilidade-explicados/) 12
> [ACID e BASE comparados (AWS)](https://aws.amazon.com/pt/compare/the-difference-between-acid-and-base-database/) 12
@@ bd5
A FGV dá uma tabela pequena, uma consulta e pergunta o resultado. Treine **executar na ordem lógica**, com o dedo na linha.
## Junções
Tabela A com ids 1, 2, 3 e tabela B com ids 2, 3, 3:
- **INNER**: 2, 3, 3 (3 linhas; a duplicata multiplica).
- **LEFT**: 1 com nulo, 2, 3, 3 (4 linhas).
- **FULL**: tudo dos dois lados. **CROSS**: 3 × 3 = 9.
## Nulo não é zero
Qualquer comparação com NULL dá **desconhecido**. `x = NULL` nunca é verdadeiro; use `IS NULL`. `COALESCE(x, 0)` troca nulo por zero, e isso **muda a média**: média de (10, NULL, 20) é 15; com COALESCE, 10.
## Agregação
```
SELECT uf, AVG(valor) AS media
FROM operacao
WHERE ano = 2026          -- filtra linhas
GROUP BY uf
HAVING COUNT(*) > 10      -- filtra grupos
ORDER BY media DESC;
```
Toda coluna do SELECT fora de agregação precisa estar no GROUP BY.
## Janela: agrega sem sumir com as linhas
```
SELECT banco, mes, valor,
  SUM(valor) OVER (PARTITION BY banco ORDER BY mes) AS acumulado,
  LAG(valor) OVER (PARTITION BY banco ORDER BY mes) AS mes_anterior,
  ROW_NUMBER() OVER (PARTITION BY banco ORDER BY valor DESC) AS pos
FROM serie;
```
**PARTITION BY** reinicia a conta; **ORDER BY** dentro da janela transforma a soma em acumulado. Para “a maior operação de cada banco”, coloque isso em uma CTE e filtre `pos = 1` fora, porque a janela é calculada depois do WHERE.
## CTE e subconsulta
`WITH t AS (...)` dá nome a um passo. **Correlacionada** é a subconsulta que usa coluna da consulta de fora e roda para cada linha. `EXISTS` para no primeiro achado.
**VIEW** guarda a consulta; **view materializada** guarda o resultado e precisa ser atualizada.
**DELETE** apaga linhas e aceita WHERE; **TRUNCATE** esvazia; **DROP** remove a tabela.
? `COUNT(*)`, `COUNT(cpf)` e `COUNT(DISTINCT cpf)` em (A, A, NULL)?
= 3, 2 e 1.
> [Rank e funções de janela em SQL (DataCamp)](https://www.datacamp.com/pt/tutorial/sql-rank) 15
> [Análise com funções de janela (Snowflake, em português)](https://docs.snowflake.com/pt/user-guide/functions-window-using) 20
@@ prog1
**Complexidade** mede como o custo cresce quando a entrada cresce. Não mede segundos.
## Do mais barato ao mais caro
O(1) < O(log n) < O(n) < O(n log n) < O(n²) < O(2ⁿ) < O(n!)
Com 1 milhão de itens: busca linear faz até 1.000.000 de passos; binária, cerca de **20**, porque corta pela metade a cada passo.
## Como ler um código
```
for i in range(n):        # n vezes
    for j in range(i):    # em média n/2
        soma += 1         # total ~ n²/2 -> O(n²)
k = n
while k > 1:              # corta pela metade
    k = k // 2            # O(log n)
```
O total é O(n² + log n) = **O(n²)**: fica só o termo dominante, sem constantes.
## Estruturas e quando usar
| Estrutura | Forte em | Fraca em |
| Vetor | acessar posição, O(1) | inserir no meio, O(n) |
| Lista encadeada | inserir no início, O(1) | acessar posição, O(n) |
| Tabela hash | buscar por chave, O(1) médio | ordem, intervalo |
| Árvore balanceada | buscar e ordenar, O(log n) | mais complexa |
| Heap | pegar o menor ou maior | buscar qualquer um |
**Pilha**: desfazer, chamadas de função, parênteses. **Fila**: atendimento, busca em largura.
**Grafos**: largura (BFS, fila) acha o menor número de arestas; profundidade (DFS, pilha); Dijkstra acha menor caminho com pesos **não negativos**.
## Ordenação
Merge sort divide, ordena e intercala: sempre n log n, usa memória extra, estável. Quick sort escolhe pivô: rápido na prática, n² se o pivô for sempre ruim. **Estável** mantém a ordem dos empatados.
## Recursão
Precisa de **caso base**. Fibonacci recursivo ingênuo é exponencial porque recalcula; guardar resultados (**memoização**, programação dinâmica) deixa linear.
**Orientação a objetos**: encapsulamento, herança, polimorfismo, abstração.
? Verificar se há repetidos em uma lista: qual a forma mais rápida?
= Percorrer uma vez guardando em um conjunto (hash): O(n). Comparar todos com todos seria O(n²).
> [Notação Big O com exemplos (freeCodeCamp)](https://www.freecodecamp.org/portuguese/news/notacao-big-o-explicada-com-exemplos/) 15
> [Busca binária em Python (Alura)](https://www.alura.com.br/artigos/busca-binaria-aprenda-implementar-python) 10
@@ prog2
A banca dá um trecho curto e pergunta a saída. Os erros vêm de detalhes. Leia os exemplos e **preveja a saída** antes do comentário.
## Referência e cópia
```
a = [1, 2]
b = a          # mesmo objeto
c = a[:]       # cópia
b.append(3)
print(a, c)    # [1, 2, 3] [1, 2]
```
```
def f(x, l=[]):
    l.append(x)
    return l
f(1); print(f(2))   # [1, 2]: a lista padrão é a mesma
```
## Comportamentos que caem
- `'dados'[1:3]` → `'ad'`; `[::-1]` inverte.
- `7 // 2` → 3; `-7 // 2` → **-4** (arredonda para baixo); `7 % 2` → 1.
- `[x*2 for x in range(5) if x % 2]` → `[2, 6]`.
- `is` compara identidade, `==` compara valor.
- **Gerador** (`yield`) produz sob demanda e se esgota depois de percorrido. **Decorador** envolve uma função com outra.
- `try/except/else/finally`: *else* roda sem erro; *finally* roda sempre.
## pandas
```
df = pd.DataFrame({'uf': ['SP','RJ','SP'], 'v': [10, 20, 30]})
df.loc[df['v'] > 10, 'uf']            # filtra linhas e escolhe coluna
df.groupby('uf')['v'].mean()          # RJ 20, SP 20
df['media'] = df.groupby('uf')['v'].transform('mean')   # mantém 3 linhas
```
Filtro com duas condições exige parênteses e `&` ou `|`: `df[(df.v > 10) & (df.uf == 'SP')]`.
`merge(how='left')` mantém todas as linhas da esquerda, e chave repetida à direita **multiplica** linhas. `concat` empilha. `pivot_table` resume em matriz. `apply` linha a linha é lento: prefira operação vetorizada.
## scikit-learn sem vazamento
```
pipe = make_pipeline(StandardScaler(), LogisticRegression())
pipe.fit(X_treino, y_treino)     # média e desvio só do treino
pipe.predict(X_teste)
```
Usar `fit_transform` no teste é erro clássico.
? `df.iloc[0:2]` e `df.loc[0:2]` com índice 0, 1, 2 devolvem quantas linhas?
= 2 e 3. O loc inclui o fim.
> [loc e iloc (DataCamp)](https://www.datacamp.com/pt/tutorial/loc-vs-iloc) 10
> [pandas do começo (DataCamp)](https://www.datacamp.com/pt/tutorial/pandas) 20
@@ prog3
Se você conhece pandas, já sabe os conceitos. Falta a tradução.
| pandas | dplyr |
| `df[df.v > 10]` | `filter(df, v > 10)` |
| `df[['uf','v']]` | `select(df, uf, v)` |
| `df.assign(d=df.v*2)` | `mutate(df, d = v * 2)` |
| `df.sort_values('v', ascending=False)` | `arrange(df, desc(v))` |
| `df.groupby('uf').v.mean()` | `group_by(uf) %>% summarise(m = mean(v))` |
| `melt` | `pivot_longer` |
## Lendo um encadeamento
```
operacoes %>%
  filter(ano == 2026) %>%
  group_by(uf) %>%
  summarise(media = mean(valor, na.rm = TRUE), n = n()) %>%
  arrange(desc(media))
```
Leia `%>%` como “e então”. O resultado de cima entra como primeiro argumento da linha de baixo. Sem `na.rm = TRUE`, um único NA torna a média **NA**.
## Bases do R
- `c(1, 2, 3)` cria vetor; `x[1]` é o **primeiro**; `x[-1]` é **todos menos o primeiro** (em Python seria o último).
- Vetor tem um só tipo: `c(1, "a")` vira texto. **Lista** aceita tipos diferentes.
- **Reciclagem**: `c(1,2,3,4) + c(10,20)` → 11 22 13 24.
- **factor** guarda categorias com níveis. `NA` é ausente; `NULL` é inexistente.
- `sapply` e `lapply` aplicam função; `lapply` sempre devolve lista.
- Fórmula: `lm(y ~ x1 + x2, data = d)`; `glm(..., family = binomial)` é logística. `summary()` mostra coeficientes e p-valores.
## ggplot2
```
ggplot(d, aes(x = ano, y = valor, color = uf)) +
  geom_line() +
  facet_wrap(~ regiao)
```
Dentro de `aes()` a cor **varia com o dado**; fora, é fixa: `geom_line(color = "blue")`. **facet** repete o gráfico por grupo.
## Junções
`left_join`, `inner_join`, `full_join`, `anti_join` (o que **não** tem par). `readr` lê, `stringr` trata texto, `lubridate` trata datas. **R Markdown** e Quarto geram relatórios reprodutíveis.
? `x <- c(5, 8, 13); x[-2]`
= 5 e 13. O índice negativo exclui a posição.
> [R para Ciência de Dados: transformação](https://pt.r4ds.hadley.nz/data-transform.html) 30
@@ prog4
## Git por dentro
Três áreas: **diretório de trabalho** → `git add` → **área de preparação** → `git commit` → **repositório local** → `git push` → **remoto**.
| Situação | Comando |
| Desfazer commit já publicado | `git revert` (cria outro commit) |
| Desfazer commit só local, mantendo mudanças | `git reset --soft HEAD~1` |
| Descartar tudo | `git reset --hard` (perde trabalho) |
| Guardar para depois | `git stash` |
| Trazer um commit específico | `git cherry-pick` |
**Conflito** ocorre quando as duas pontas mudam o mesmo trecho. O Git para e você decide.
## Testes
Pirâmide: muitos **unitários**, alguns de **integração**, poucos de **ponta a ponta**. **Mock** substitui dependência externa. **TDD**: escreve o teste, vê falhar, faz passar, melhora. **Cobertura** alta não garante bom teste. Em dados, teste também esquema, nulos, unicidade e faixa de valores.
## Docker
```
FROM python:3.12-slim
WORKDIR /app
COPY requirements.txt .
RUN pip install -r requirements.txt   # roda ao construir a imagem
COPY . .
CMD ["python", "app.py"]              # roda ao iniciar o contêiner
```
Cada instrução gera camada em cache; copiar o requirements antes do código evita reinstalar tudo. Contêiner é descartável: dado que precisa ficar vai em **volume**. Comparado à máquina virtual, é mais leve porque **compartilha o kernel**.
## Kubernetes
Você declara o estado desejado (“3 réplicas”) e ele mantém. Caiu um Pod, ele cria outro.
- **Deployment**: versões e réplicas. **StatefulSet**: aplicações com identidade e disco, como bancos.
- **Service**: endereço fixo. **Ingress**: entrada HTTP externa.
- **ConfigMap** e **Secret**: configuração e segredo fora da imagem. **HPA**: escala pelo uso.
## Entrega
**Blue-green**: dois ambientes, troca de uma vez. **Canário**: libera para poucos e amplia. **MLOps** acrescenta versão de dados e modelo, registro de experimentos e monitoramento de drift.
? Um commit com erro já foi baixado por colegas. Reset ou revert?
= Revert. O reset reescreveria a história que os outros já têm.
> [Pro Git em português (capítulos 2 e 3)](https://git-scm.com/book/pt-br/v2) 20
> [Kubernetes: visão geral](https://kubernetes.io/pt-br/docs/concepts/overview/) 10
@@ eng1
Pipeline é o caminho do dado da origem até quem usa. A pergunta da banca quase sempre é: **o que acontece quando algo dá errado?**
## ETL ou ELT
No **ETL**, o dado chega pronto ao destino. Bom quando há regra de privacidade (mascarar antes de carregar) ou destino limitado. No **ELT**, chega bruto e é transformado no próprio destino, que tem potência de sobra. Permite refazer a regra sem extrair de novo.
## Carga completa, incremental e CDC
- **Completa**: copia tudo. Simples e cara.
- **Incremental por data**: só o que tem *atualizado_em* maior que a última carga. Não vê linhas **apagadas**.
- **CDC por log**: lê o diário do banco. Vê inserção, alteração e exclusão, quase em tempo real.
## Idempotência, com exemplo
A tarefa de 10/03 falhou depois de gravar metade. Ao rodar de novo:
- Com `INSERT`, as linhas **duplicam**.
- Com “apagar a partição 10/03 e gravar”, ou `MERGE` pela chave, o resultado é o mesmo de uma execução perfeita. Isso é idempotência.
## Airflow
```
with DAG("credito", schedule="@daily", start_date=..., catchup=False) as dag:
    extrai >> valida >> [carrega, avisa]
```
- **DAG**: tarefas e dependências, **sem ciclo**.
- **Operator** define a tarefa; **sensor** espera; **hook** conecta a sistemas.
- **Scheduler** decide quando; **executor** onde; **worker** executa.
- **Retries** tentam de novo. Regra padrão (`all_success`): se uma anterior falha, a seguinte não roda.
- `catchup=True` cria uma execução para cada intervalo desde o *start_date*.
## Qualidade no caminho
Valide na entrada (esquema, nulos, faixa), isole os registros ruins em **quarentena** em vez de derrubar tudo e reconcilie no fim: contagem e soma da origem = destino.
**Orquestrar** é coordenar a ordem; **processar** é trabalho de Spark ou do banco.
? Por que passar um DataFrame de 5 GB por XCom é errado?
= XCom vai para o banco de metadados do Airflow. Grave o dado no armazenamento e passe só o caminho.
> [DAGs, documentação do Airflow (em inglês)](https://airflow.apache.org/docs/apache-airflow/stable/core-concepts/dags.html) 20
@@ eng2
## Linha ou coluna?
Imagine 100 colunas e uma consulta que usa 2. No formato **por linha** (CSV, Avro), lê-se tudo. No **colunar** (Parquet, ORC), só as 2. E valores parecidos juntos comprimem melhor.
| Formato | Organização | Use para |
| CSV | linha, texto, sem tipo | troca simples |
| JSON | texto, aninhado | APIs |
| Avro | linha, binário, com esquema | mensagens, gravação contínua |
| Parquet / ORC | coluna, binário | análise |
**Evolução de esquema**: compatível para trás significa que o leitor novo entende dado antigo. Campo novo com **valor padrão** preserva isso.
## APIs
**REST** usa recursos e verbos HTTP, sem estado no servidor. **GraphQL**: o cliente pede só os campos que quer. **gRPC**: binário e rápido entre serviços. **Webhook**: o servidor avisa você, em vez de você perguntar.
Códigos: 2xx deu certo (201 criado), 4xx erro **do cliente** (400, 401, 403, 404, 429), 5xx erro **do servidor**.
Boas práticas: paginação, limite de requisições, espera crescente entre tentativas (*backoff*) e chave de idempotência em POST. **OAuth 2.0** autoriza sem entregar a senha; **JWT** é um token assinado, **não cifrado**.
## Por que usar fila
Quem produz não espera quem consome. Se o consumidor cai, as mensagens aguardam. **Fila de mensagens mortas** (DLQ) guarda as que falharam repetidas vezes.
## Kafka, com números
Tópico *pagamentos* com **4 partições**.
- Grupo com 4 consumidores: uma partição cada. Com **6**: dois ficam **parados**. Com 2: duas partições cada.
- Outro grupo (antifraude) lê tudo de novo, de forma independente.
- Chave = conta: todos os eventos da conta caem na mesma partição, **em ordem**. Entre partições não há ordem.
- **Offset** marca até onde cada grupo leu. Dá para voltar e reler.
- **Fator de replicação** 3: cada partição tem cópias em 3 *brokers*, uma delas é a líder.
- `acks=all` espera as réplicas em sincronia: mais seguro, mais lento.
? Você precisa dobrar o consumo de um grupo já com 4 consumidores em 4 partições. O que fazer?
= Aumentar as partições (e os consumidores). Só somar consumidores não adianta. Atenção: mudar partições altera o destino das chaves.
> [O que é Apache Kafka (AWS, em português)](https://aws.amazon.com/pt/what-is/apache-kafka/) 12
> [Conceitos do Kafka (Red Hat, em português)](https://docs.redhat.com/pt-br/documentation/red_hat_amq/7.6/html/amq_streams_on_openshift_overview/kafka-concepts_str) 12
@@ eng3
## A ideia
Dado grande demais para uma máquina é dividido em **partições**, processadas em paralelo. O custo está em **mover** dado entre máquinas (*shuffle*), não em calcular.
## Quem é quem no Spark
**Driver** monta o plano; **executores** rodam **tarefas** (uma por partição). Uma **ação** dispara um **job**, dividido em **stages** nos pontos de shuffle.
```
df = spark.read.parquet("operacoes")      # nada roda
f  = df.filter(df.ano == 2026)            # nada roda
g  = f.groupBy("uf").sum("valor")         # nada roda (terá shuffle)
g.show()                                  # agora roda: 2 stages
```
A preguiça permite ao **Catalyst** otimizar: ele empurra o filtro para a leitura e lê só as colunas usadas.
Se você chamar duas ações sobre o mesmo *g*, tudo é **recalculado**, a não ser que use `cache()`.
## RDD, DataFrame, Dataset
**RDD** é a base, sem esquema e sem otimização automática. **DataFrame** tem colunas e usa o Catalyst: prefira. Tolerância a falha vem da **linhagem**: perdeu uma partição, recalcula a partir da origem.
## Problemas e soluções
| Sintoma | Causa | Saída |
| Uma tarefa demora muito mais | skew | salting, AQE, broadcast |
| Memória do driver estoura | `collect()` em dado grande | gravar ou `take(n)` |
| Milhares de arquivos pequenos | partições demais | `coalesce` antes de gravar |
| UDF Python lenta | vai e volta com o Python | função nativa ou pandas UDF |
## Hadoop
**HDFS** divide arquivos em blocos (128 MB por padrão) com 3 cópias. **NameNode** é o mapa; perdê-lo sem alta disponibilidade para tudo. **MapReduce**: *map* gera pares chave-valor, *shuffle* agrupa, *reduce* resume. Grava em **disco** entre etapas; Spark mantém em **memória** e por isso é mais rápido em processos iterativos.
? Juntar 2 TB de operações com 5 MB de cadastro de bancos: como evitar o shuffle?
= Broadcast join: copia a tabela pequena para cada executor, e a grande não se move.
> [Guia de RDD do Spark: operações e shuffle (em inglês)](https://spark.apache.org/docs/latest/rdd-programming-guide) 25
@@ eng4
## Quem cuida do quê
| | Local | IaaS | PaaS | SaaS |
| Dados e acesso | você | você | você | **você** |
| Aplicação | você | você | você | provedor |
| Sistema operacional | você | você | provedor | provedor |
| Servidor físico | você | provedor | provedor | provedor |
Repare: **dados e acessos são sempre seus**. Nenhum modelo transfere essa responsabilidade. Exemplos: máquina virtual (IaaS), banco gerenciado (PaaS), e-mail (SaaS). **FaaS** ou *serverless*: função roda por evento e você paga pelo uso.
**Características do NIST**: autosserviço, acesso amplo pela rede, conjunto compartilhado de recursos, elasticidade rápida e serviço medido.
**Risco de aprisionamento** (*lock-in*): reduz com formatos abertos, contêineres e plano de saída.
## Tempo real
**Lote** processa em blocos; **fluxo** processa evento a evento ou em microlotes.
Um pagamento feito às 9h58 chega às 10h03. O **tempo do evento** é 9h58; o **de processamento**, 10h03. Se a janela é por evento, ela pertence às 9h. A **marca d'água** (*watermark*) de 10 minutos diz: aceito atrasos até aí; depois, descarto ou trato à parte.
- **Tumbling**: janelas fixas, sem sobreposição. **Sliding**: 10 minutos a cada 2, com sobreposição. **Sessão**: fecha após inatividade.
**Lambda**: camada de lote + camada rápida (dois códigos). **Kappa**: só fluxo, reprocessando o log.
## Observabilidade
**Métrica** diz *que* há problema; **rastro** (*trace*) diz *onde*; **log** diz *por quê*. **SLI** é o indicador medido, **SLO** a meta interna, **SLA** o contrato com penalidade.
Em dados, vigie: atualidade, volume, esquema, distribuição e linhagem.
## Continuidade
**RPO** 1h: posso perder até 1 hora de dados, então preciso copiar ao menos a cada hora. **RTO** 4h: tenho 4 horas para voltar. Alta disponibilidade evita parar; recuperação de desastre faz voltar.
? O provedor SaaS vazou porque um funcionário seu usou senha fraca. De quem é a responsabilidade?
= Sua. Gestão de identidades e acessos continua com o cliente em qualquer modelo.
> [Responsabilidade compartilhada em IaaS, PaaS e SaaS](https://www.computerweekly.com/br/tip/O-modelo-de-responsabilidade-compartilhada-na-nuvem-para-IaaS-PaaS-e-SaaS) 12
@@ est1
## Resumir dados
Salários (mil): 3, 3, 4, 5, 35. Média = 10; mediana = 4; moda = 3. Um valor extremo puxou a média. Por isso, com **assimetria**, a mediana descreve melhor.
**Variância** é a média dos quadrados dos desvios; na **amostra**, divide-se por n − 1. **Desvio-padrão** volta à unidade original.
**Efeito de transformar**: se todos ganham +2, a média sobe 2 e o desvio não muda. Se tudo dobra, média e desvio dobram, variância quadruplica.
**Quartis**: Q1 = 20, Q3 = 40 → IQR = 20. Cercas: 20 − 30 = −10 e 40 + 30 = 70. Um valor 75 é outlier.
**Correlação** vai de −1 a 1 e mede só relação **linear**. Correlação zero não garante independência (y = x² com x simétrico).
## Probabilidade
- P(A ou B) = P(A) + P(B) − P(A e B).
- **Mutuamente exclusivos**: não ocorrem juntos. **Independentes**: um não informa sobre o outro. Eventos exclusivos com probabilidade positiva são **dependentes**: se um ocorreu, o outro não.
## Bayes pela tabela de 1.000
2% das operações são fraude. O modelo acerta 90% das fraudes e dá alarme falso em 10% das normais. Alarme tocou: qual a chance de fraude?
| | Alarme | Sem alarme | Total |
| Fraude | 18 | 2 | 20 |
| Normal | 98 | 882 | 980 |
P = 18 ÷ (18 + 98) = **15,5%**. Baixo, porque a fraude é rara. A FGV oferece 90% como pegadinha.
## Esperança e variância
E(aX + b) = aE(X) + b. Var(aX + b) = a²Var(X). Var(X ± Y) = Var(X) + Var(Y) **± 2Cov(X,Y)**; se independentes, a covariância é zero e as variâncias **somam** até na diferença.
Var(X) = E(X²) − [E(X)]².
? Dois eventos com P(A)=0,5, P(B)=0,4 e P(A ou B)=0,7. São independentes?
= P(A e B) = 0,5 + 0,4 − 0,7 = 0,2 = 0,5 × 0,4. Sim.
> [Probabilidade, livro da UFRGS](https://www.ufrgs.br/probabilidade-estatistica/livro/livro_completo/ch2-prob.html) 20
> [Probabilidade condicional interativa (Mathigon)](https://pt.mathigon.org/course/intro-probability/conditional-probability) 10
@@ est2
Primeiro reconheça a situação. A conta vem depois.
| A história fala de | Distribuição |
| sucesso ou fracasso, uma vez | Bernoulli |
| número de sucessos em *n* tentativas | **Binomial** |
| tentativas até o primeiro sucesso | Geométrica |
| sorteio **sem reposição** | Hipergeométrica |
| contagem de eventos por tempo ou área | **Poisson** |
| tempo **entre** eventos | **Exponencial** |
| soma de muitas causas pequenas | Normal |
| produto de fatores positivos (renda, preço) | Lognormal |
## Exemplos resolvidos
**Binomial**: 5 operações, 20% de atraso. P(exatamente 1) = 5 × 0,2 × 0,8⁴ = **0,41**. P(ao menos 1) = 1 − 0,8⁵ = **0,67**.
**Poisson**: 3 falhas por dia. Em 2 dias, λ = **6**. P(zero em 2 dias) = e⁻⁶.
**Exponencial**: média de 10 minutos, então taxa 0,1. P(T > 20) = e⁻² ≈ 0,135. **Sem memória**: já ter esperado 15 minutos não muda a chance de esperar mais 20.
**Normal**: média 100, desvio 15. P(X > 130): z = 2, logo cerca de **2,3%**.
Binomial com n grande e p pequeno se aproxima da Poisson (λ = np); com np e n(1−p) grandes, da normal.
## Teorema central do limite
A **média amostral** tende à normal quando n cresce, seja qual for a distribuição original (com variância finita). Os dados em si **não** ficam normais. **Lei dos grandes números**: a média amostral converge para a verdadeira.
## Valores extremos
A normal **subestima** crises, porque suas caudas são finas. A teoria dos valores extremos modela só a cauda.
1. **Blocos máximos**: pegue a maior perda de cada ano → distribuição **GEV**. Desperdiça dados.
2. **Acima do limiar** (*POT*): pegue todas as perdas acima de *u* → **Pareto generalizada**. Aproveita mais.
O parâmetro de forma **ξ > 0** indica cauda pesada, típica de perdas financeiras. Ligados a isso: **VaR** (perda que só é excedida em x% dos casos) e **Expected Shortfall** (perda média **além** do VaR).
? Chegam 4 alertas por hora. Qual a chance de nenhum em 30 minutos?
= λ = 2, P(0) = e⁻² ≈ 13,5%.
> [Distribuições, livro da UFRGS](https://www.ufrgs.br/probabilidade-estatistica/livro/livro_completo/cpt3/ch3_distribuicoes.html) 25
@@ est3
Inferência é falar da população olhando a amostra, **com erro declarado**.
## Estimador
**Não viesado**: acerta em média. **Eficiente**: varia pouco. **Consistente**: chega ao valor real quando n cresce. **Erro quadrático médio** = variância + viés².
## Intervalo de confiança
Amostra de 100, média 50, desvio 20. Erro padrão = 20/√100 = 2. IC 95% = 50 ± 1,96 × 2 = **46,1 a 53,9**.
Mais confiança **alarga**; mais amostra **estreita**; reduzir a margem à metade exige **4 vezes** mais dados.
Use **t** quando o desvio é estimado e a amostra é pequena.
## Teste, em 5 passos
1. H₀ (sem efeito, sempre com igualdade) e H₁.
2. Escolha α (0,05).
3. Calcule a estatística: (53 − 50) ÷ 2 = 1,5.
4. p-valor bilateral ≈ 0,13.
5. 0,13 > 0,05: **não rejeito** H₀. Isso não prova que H₀ é verdadeira.
Regra rápida: se o IC de 95% contém o valor de H₀, não se rejeita a 5% no teste bilateral.
## Erros, como em um julgamento
H₀ = inocente. **Tipo I**: condenar inocente (α). **Tipo II**: soltar culpado (β). Reduzir um aumenta o outro, a menos que cresça a amostra.
**Significância não é importância**: com 1 milhão de registros, diferença minúscula fica significativa.
**Testes múltiplos**: em 20 testes a 5%, espera-se um falso positivo. **Bonferroni** divide α pelo número de testes.
## Qual teste usar
| Pergunta | Paramétrico | Não paramétrico |
| Dois grupos independentes | t de Student | Mann-Whitney |
| Antes e depois, mesmos sujeitos | t pareado | Wilcoxon |
| Três ou mais grupos | ANOVA | Kruskal-Wallis |
| Associação entre categorias | — | qui-quadrado |
| Normalidade | — | Shapiro-Wilk |
ANOVA diz que **alguma** média difere, não qual.
**Bootstrap**: sorteie com reposição da própria amostra milhares de vezes para estimar a incerteza.
**Bayesiana**: parte de uma crença *a priori* e atualiza para a *posteriori*. O intervalo de **credibilidade**, este sim, diz a probabilidade de o parâmetro estar ali.
? p = 0,03. Pode-se dizer que há 3% de chance de H₀ ser verdadeira?
= Não. É a chance de ver dado tão extremo **se** H₀ fosse verdadeira.
> [Inferência, livro da UFRGS](https://www.ufrgs.br/probabilidade-estatistica/livro/livro_completo/cpt5/ch5_inf_num.html) 25
@@ est4
## Ler uma regressão
Inadimplência = 2,0 + 0,5 × juros − 0,3 × renda
- **0,5**: um ponto a mais de juros está associado a 0,5 ponto a mais de inadimplência, **com a renda constante**.
- **R² = 0,60**: o modelo explica 60% da variação. Não prova causa nem boa previsão.
- **t** = coeficiente ÷ erro-padrão. Acima de 2 em módulo, em geral significativo.
- **F** testa todos os coeficientes juntos.
Mínimos quadrados escolhe a reta que minimiza a soma dos **quadrados dos resíduos**.
## O que estraga e o que não estraga
Faça sempre duas perguntas: o **coeficiente** continua certo? O **erro-padrão** continua certo?
- **Heterocedasticidade** (dispersão dos erros cresce com a renda): coeficiente certo, erro-padrão errado. Saída: erros **robustos** (White).
- **Multicolinearidade** (duas variáveis quase iguais): coeficiente certo, mas instável. VIF acima de 10 acende alerta.
- **Endogeneidade**: coeficiente **errado**, e mais dados não resolvem. É o pior.
## De onde vem a endogeneidade
1. **Variável omitida**: educação e salário, sem medir habilidade.
2. **Causalidade reversa**: mais polícia e mais crime.
3. **Erro de medida** na explicativa.
**Variável instrumental** resolve se for **relevante** (afeta X) e **exógena** (só afeta Y por meio de X). Estima-se em dois estágios (2SLS).
## Logística
Prevê probabilidade entre 0 e 1. Coeficiente 0,7 → e⁰·⁷ ≈ 2: a **chance** (*odds*) dobra. Se a probabilidade era 50% (chance 1), vai a chance 2, ou 67%, e **não** 100%.
## Dados em painel
Os mesmos bancos em vários anos. **Efeitos fixos** eliminam tudo que é próprio do banco e não muda no tempo (cultura, sede). Por isso, não estimam o efeito de variável constante. **Efeitos aleatórios** supõem que essa parte não se relaciona com X. **Hausman** decide: rejeitou, use fixos.
**Dummies**: com 4 categorias, use **3**. Usar 4 com intercepto é a armadilha da variável dummy.
? log(salário) = 1,2 + 0,08 × anos de estudo. Interprete.
= Cada ano a mais está associado a cerca de 8% a mais de salário.
> [Regressão linear, Enap (capítulos 2 a 4)](https://professor.ufrgs.br/dagnino/files/chein_2019_livro_regressao_linear.pdf) 30
@@ est5
## Séries temporais
Uma série tem **tendência, sazonalidade, ciclo e ruído**. O passado influencia o presente, então embaralhar os dados é proibido.
**Estacionária**: oscila em torno de um nível fixo com variância estável. O PIB não é; sua variação, muitas vezes, é. **Diferenciar** (hoje menos ontem) remove tendência: é o **d** do ARIMA.
Regredir uma série com tendência em outra gera **regressão espúria**: R² alto sem relação real. Exceção: se as duas andam juntas no longo prazo, são **cointegradas**.
**Achar p e q**: PACF corta no *p* (AR) e ACF corta no *q* (MA). **SARIMA** acrescenta sazonalidade. Resíduos devem ser **ruído branco** (Ljung-Box). Compare modelos por **AIC/BIC** (menor é melhor). **GARCH** modela a **variância**, útil em finanças. **VAR** modela várias séries juntas.
## Sobrevivência
Modela o **tempo até o evento** (inadimplência). Quem ainda não atrasou no fim do estudo está **censurado**: não é descartado, porque sabemos que resistiu *pelo menos* até ali.
**Kaplan-Meier**: 10 contratos, no mês 1 um falha → S = 0,9. Dois são censurados. No mês 2, dos 7 em risco, um falha → S = 0,9 × 6/7 = **0,77**.
**Cox**: razão de risco 1,5 significa risco 50% maior a cada instante.
## Causa e efeito
O ideal é comparar a mesma unidade com e sem o tratamento, o que é impossível. Cada método constrói um **contrafactual**:
- **Experimento**: sorteio torna os grupos comparáveis.
- **Diferença em diferenças**: tratados foram de 10 para 16; controle, de 8 para 11. Efeito = 6 − 3 = **3**. Hipótese: sem o programa, as tendências seriam paralelas.
- **Regressão descontínua**: quem tirou 59 é quase igual a quem tirou 60. Compare perto do corte.
- **Pareamento**: acha gêmeos pelas características **observadas**. Se algo não observado importa, continua viesado.
- **Controle sintético**: um só estado tratado, comparado a uma média ponderada de outros.
**Confundidor** afeta causa e efeito: controle. **Mediador** está no caminho: não controle se quer o efeito total.
? No ADF, p = 0,60. A série é estacionária?
= Não se rejeitou a raiz unitária: há indício de que não é. Diferencie e teste de novo.
> [ARIMA na prática (DataCamp)](https://www.datacamp.com/pt/tutorial/arima) 12
> [Avaliação de Impacto na Prática, Banco Mundial (p. 125 a 175)](https://documents1.worldbank.org/curated/pt/551591524130557481/pdf/59998-PORTUGESE-PUBLIC.pdf) 30
