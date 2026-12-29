@@ viz1
Análise exploratória (EDA) é a conversa com o dado **antes** do modelo: o que existe, o que falta, o que é estranho. Tukey a separou da análise confirmatória, que testa hipóteses.
## Roteiro
1. **Estrutura**: linhas, colunas, tipos, chave. O que é uma linha?
2. **Qualidade**: nulos, duplicatas, valores impossíveis (idade 230).
3. **Uma variável**: histograma, box-plot, frequências.
4. **Duas variáveis**: dispersão, box-plot por grupo, tabela cruzada.
5. **Várias**: matriz de correlação, cor por grupo.
## Ausentes: por que faltou?
| Mecanismo | Exemplo | Consequência |
| **MCAR** | o servidor caiu e perdeu linhas ao acaso | apagar perde dados, mas não enviesa |
| **MAR** | jovens respondem menos a renda, e você tem a idade | impute usando a idade |
| **MNAR** | quem ganha muito esconde a renda | o mais difícil: o próprio valor explica a falta |
**Imputar** pela média achata a variância e enfraquece correlações. Melhor: mediana por grupo, k-NN, regressão ou **imputação múltipla**, que gera várias bases e carrega a incerteza. Crie também uma coluna “estava ausente”: a falta pode ser informação.
## Outliers
Erro de digitação corrige-se. Valor raro **verdadeiro** se investiga: em fraude, ele é o alvo. Tratamentos: *winsorizar* (limitar ao percentil), transformar com log ou usar método robusto.
## Transformar
- **Log** reduz assimetria à direita (renda, valores).
- **Padronizar** (z) quando a distância ou a penalização importa. **Min-max** leva a 0 e 1, mas um extremo esmaga o resto.
- **One-hot** cria uma coluna por categoria; **ordinal** só quando existe ordem; **codificação pelo alvo** exige cuidado com vazamento.
- **Discretizar** transforma número em faixa e perde informação.
## Simpson
O banco A aprova mais em cada faixa de renda, mas menos no total, porque atende mais gente de renda baixa. O total mistura **composição**. Compare dentro dos grupos.
? Preencher nulos com a média **antes** de separar treino e teste está certo?
= Não. A média usaria o teste: é vazamento. Calcule só no treino.
> [Transformação e resumo de dados (R4DS em português)](https://pt.r4ds.hadley.nz/data-transform.html) 15
@@ viz2
## Indicador não é qualquer número
**Métrica** é medida (“1.200 chamados”). **KPI** é a métrica ligada a um objetivo, com meta, dono e prazo (“95% resolvidos em 48h até junho”).
| Nível | Pergunta | Exemplo em fiscalização |
| Insumo | quanto usei? | 20 auditores |
| Produto | o que entreguei? | 300 fiscalizações |
| Resultado | o que mudou? | menos irregularidades |
| Impacto | que diferença fez? | sistema mais seguro |
**Eficiência**: 300 fiscalizações com metade do custo. **Eficácia**: a meta era 300 e foi cumprida. **Efetividade**: o sistema ficou mais seguro. Um órgão pode ser eficaz e não efetivo.
**Lei de Goodhart**: quando a medida vira meta, deixa de ser boa medida. Meta de “tempo de atendimento” faz desligar na cara do usuário.
## Que gráfico usar
| Pergunta | Gráfico |
| Como evoluiu? | linha |
| Quem é maior? | barras horizontais ordenadas |
| Como se distribui? | histograma, box-plot, violino |
| Há relação? | dispersão |
| Como o total se forma? | barras empilhadas, treemap, cascata |
| Onde? | mapa (use **taxa**, não total) |
| Padrão em duas dimensões? | mapa de calor |
**Histograma** é de variável contínua (barras coladas); **gráfico de barras** é de categorias.
## Como um gráfico engana
- Barra com eixo que não começa em zero: exagera diferenças. Em **linha**, o corte é aceitável se estiver claro.
- Dois eixos verticais: sugerem relação que não existe.
- 3D e área: o olho compara mal.
- Período escolhido a dedo e total sem ajustar por população ou inflação.
**Gestalt**: proximidade, semelhança, continuidade e fechamento fazem o olho agrupar. Use espaço em vez de linhas. **Atributos pré-atentivos** (cor, tamanho, posição) são vistos antes de pensar: reserve a cor forte para uma só mensagem.
? Mapa do Brasil com o total de fraudes por estado mostra São Paulo no topo. O que há de errado?
= Reflete a população. Use fraudes por 100 mil operações ou habitantes.
> [Dicas para visualizações eficazes (Tableau)](https://www.tableau.com/pt-br/learn/articles/data-visualization-tips) 10
> [Como escolher o tipo de visualização (Alura)](https://www.alura.com.br/artigos/tipo-de-visualizacao-de-dados) 12
@@ viz3
## Do dado ao painel
**Power Query** (linguagem M) limpa e combina → **modelo** (tabelas e relações) → **DAX** (cálculos) → **relatório** → **Serviço** (publica, atualiza, compartilha).
**Query folding**: o Power Query empurra a transformação para o banco de origem. Mais rápido.
## Modelo
Estrela, com relação **1:N** da dimensão para o fato e filtro em direção única. Filtro bidirecional pode gerar ambiguidade. Tenha uma **tabela calendário** contínua: sem ela, a inteligência de tempo falha.
## Contexto: o coração do DAX
**Contexto de filtro** é o conjunto de filtros que chega à célula do visual: linha, coluna, segmentação. **Contexto de linha** existe em coluna calculada e em iteradores.
```
Total = SUM(Operacoes[Valor])
Total SP = CALCULATE([Total], UF[Sigla] = "SP")
% do Total = DIVIDE([Total], CALCULATE([Total], ALL(UF)))
Receita = SUMX(Itens, Itens[Qtd] * Itens[Preco])
Acumulado = TOTALYTD([Total], Calendario[Data])
Ano Ant = CALCULATE([Total], SAMEPERIODLASTYEAR(Calendario[Data]))
```
- Na linha “RJ” de uma matriz, `[Total]` soma só o RJ. `[Total SP]` mostra SP **em todas as linhas**, porque o filtro novo **substitui** o do mesmo campo.
- `ALL(UF)` ignora até a segmentação; `ALLSELECTED` respeita o que o usuário escolheu.
- `DIVIDE` trata divisão por zero.
- `KEEPFILTERS` soma o filtro novo ao existente em vez de substituir.
**Medida ou coluna?** Se precisa fatiar ou filtrar por ela, coluna. Se é resultado que muda com o filtro, medida.
## Conexão
| Modo | Dado | Quando |
| Import | cópia em memória | padrão, mais rápido |
| DirectQuery | consulta a origem | volume enorme ou tempo quase real |
| Composto | mistura | os dois casos |
**RLS**: papel com filtro DAX, como `[Email] = USERPRINCIPALNAME()`. Ocultar coluna **não é** segurança.
? Média de margem = SUM(Lucro)/SUM(Receita) deve ser medida ou coluna?
= Medida. Como coluna, a soma ou média de percentuais por linha daria resultado errado.
> [Fundamentos de DAX em 30 minutos (Microsoft)](https://support.microsoft.com/pt-br/Excel/quickstart-learn-dax-basics-in-30-minutes) 25
> [CALCULATE, referência oficial](https://learn.microsoft.com/pt-br/dax/calculate-function-dax) 10
@@ viz4
Este tema é forte candidato a **discursiva**. Estude pensando em como escreveria.
## Comece pelo leitor
Antes de abrir a ferramenta: **quem** decide, **qual decisão**, **com que frequência**?
| | Operacional | Tático | Estratégico |
| Quem | equipe | gerência | diretoria |
| Pergunta | o que está parado agora? | onde a área piora? | estamos no rumo? |
| Atualização | minutos ou horas | dia ou semana | mês |
| Conteúdo | filas, alertas | comparações, tendência | 5 a 7 KPIs com meta |
## Hierarquia de leitura
O olho entra pelo **alto à esquerda**. Ponha ali o principal. Siga a regra de Shneiderman: **visão geral primeiro, zoom e filtro depois, detalhe sob demanda**. Agrupe o que se relaciona e corte o que não muda decisão.
## Da descrição à história
Fraco: *“Inadimplência por mês, 2024 a 2026”.*
Forte: *“Inadimplência dobrou desde junho, puxada pelo cartão; limitar o rotativo reduziria 1,5 ponto”.*
1. **Contexto**: vinha estável em 3%.
2. **Conflito**: subiu para 6%, e 80% da alta vem do cartão.
3. **Resolução**: a proposta e o que se espera dela.
Mostre a linha do cartão colorida e as demais em cinza.
## Falar de incerteza
Não diga “a inflação será 4,2%”. Diga “a projeção central é 4,2%, com faixa provável de 3,6% a 4,8%, se o câmbio ficar estável”. O **gráfico de leque** (*fan chart*), usado por bancos centrais, abre a faixa conforme o horizonte.
Prefira frequência natural: “3 em cada 100” é mais claro que “0,03”.
## Acessibilidade
Contraste suficiente, texto alternativo, nunca só cor para diferenciar, cuidado com vermelho e verde juntos.
## Ética
Não esconder ressalva, não cortar período, dizer a fonte e a data.
? A diretora pergunta: “Posso confiar neste modelo?” Você responde com AUC de 0,91?
= Não sozinho. Traduza: “De cada 10 fraudes ele encontra 8, e 1 em cada 4 alertas é falso; por isso alguém revisa antes de bloquear.”
> [Storytelling com dados, curadoria do LA-BORA! gov](https://www.gov.br/servidor/pt-br/assuntos/laboragov/curadoria-tematica/storytelling-com-dados.pdf) 15
@@ ml1
Aprender de máquina é achar padrão que **funcione em dado novo**. Acertar o passado é fácil; por isso tudo gira em torno de generalizar.
## Tipos de aprendizado
**Supervisionado** (há resposta): classificação ou regressão. **Não supervisionado**: agrupamento, redução. **Semissupervisionado**: poucas respostas. **Autossupervisionado**: cria a resposta a partir do dado (prever a palavra escondida). **Por reforço**: agente, ação e recompensa.
## Viés e variância
Imagine alvo e dardos. **Viés alto**: todos longe do centro, no mesmo lugar (modelo simples demais). **Variância alta**: espalhados (modelo que muda muito com a amostra).
| Erro no treino | Erro na validação | Diagnóstico | O que fazer |
| alto | alto | subajuste | modelo mais rico, mais atributos |
| baixo | alto | sobreajuste | regularizar, podar, mais dados, parada antecipada |
| baixo | baixo | bom | conferir vazamento |
## Regularização
Soma ao erro uma multa pelo tamanho dos coeficientes. **L1** usa o valor absoluto e **zera** alguns; **L2** usa o quadrado e encolhe todos; **Elastic Net** mistura. λ grande demais → subajuste.
## Validação
**Treino** ensina, **validação** escolhe, **teste** dá a nota final. Se você olha o teste para decidir, ele vira validação.
**k-fold** com k = 5: treina 5 vezes, cada parte serve de prova uma vez, e a nota é a média. Variações: **estratificado** (mantém proporção de classes), **por grupo** (o mesmo cliente não fica nos dois lados), **temporal** (treina no passado, testa no futuro). **Aninhado** separa escolha de hiperparâmetro e avaliação.
## Vazamento: como aparece
- Coluna que só existe depois do fato (“data da cobrança” para prever inadimplência).
- Normalizar ou balancear **antes** de dividir.
- Embaralhar série temporal.
Sinal: resultado bom demais.
**Hiperparâmetro** é escolhido por você (profundidade); **parâmetro** é aprendido (peso). Busca em grade, aleatória ou bayesiana.
**Desbalanceamento**: pesos por classe, sobreamostragem (SMOTE, só no treino), ajuste do limiar.
? Acurácia de 99% no treino e 71% na validação. Aumentar a profundidade da árvore ajuda?
= Piora. É sobreajuste: reduza a complexidade ou regularize.
> [Curso intensivo de ML do Google: sobreajuste](https://developers.google.com/machine-learning/crash-course/overfitting/test-your-knowledge?hl=pt-br) 15
> [Curso intensivo de ML do Google: início](https://developers.google.com/machine-learning/crash-course?hl=pt-br) 15
@@ ml2
Saiba de cada algoritmo: **como decide, o que supõe, onde falha**.
## Árvore e seus conjuntos
A árvore faz perguntas (“renda < 3 mil?”) escolhendo a que mais **purifica** os grupos, por **Gini** ou **entropia** (ganho de informação). Fácil de explicar, mas instável.
- **Bagging / random forest**: muitas árvores em paralelo, cada uma vendo amostra e atributos sorteados; votam. Erros diferentes se cancelam → menos **variância**.
- **Boosting**: árvores rasas em fila; cada uma foca no que a anterior errou → menos **viés**. Mais preciso e mais fácil de sobreajustar. Taxa de aprendizado menor pede mais árvores.
- **Stacking**: um modelo aprende a combinar outros.
**Entropia**: grupo meio a meio tem 1 bit; grupo puro tem 0.
## Os demais
**Regressão logística**: fronteira linear, dá probabilidade, interpretável. **k-NN**: copia os vizinhos; lento para prever e sofre com muitas dimensões. **SVM**: a fronteira com a maior folga; só os **vetores de suporte** a definem; *C* grande tolera menos erro. **Naive Bayes**: multiplica probabilidades como se os atributos fossem independentes; ótimo em texto, com suavização de Laplace para palavra nunca vista.
## Agrupamento
**k-means**: escolhe k centros, atribui cada ponto ao mais próximo, recalcula, repete. Converge, mas a um ótimo **local**: por isso se roda várias vezes. **Silhueta** próxima de 1 = grupos bem separados.
**DBSCAN**: parte de pontos com muitos vizinhos dentro de um raio; quem sobra é **ruído**. Acha formas livres. **Hierárquico**: junta os mais próximos e desenha a árvore; corte na altura desejada.
**Mistura gaussiana** (EM): pertinência em probabilidade.
## Redução
**PCA** gira os eixos para concentrar a variância nos primeiros. Se os autovalores são 6, 3 e 1, o 1º explica **60%** e os dois primeiros, 90%. **t-SNE e UMAP** servem para **visualizar**; a distância entre grupos não é confiável.
## Outros
**Isolation Forest** acha anomalia (ponto que se isola em poucos cortes). **Regras de associação**: suporte (frequência), confiança (P(B|A)) e **lift** (acima de 1, associação positiva).
? Preciso escalar as variáveis para random forest? E para k-means?
= Não para a floresta, que só compara cortes. Sim para o k-means, que usa distância.
> [Curso intensivo de ML do Google (regressão logística e classificação)](https://developers.google.com/machine-learning/crash-course?hl=pt-br) 25
@@ ml3
## A matriz, com fraude
1.000 operações, 50 fraudes. O modelo marcou 60, e 40 eram fraude.
| | Previu fraude | Previu normal |
| Era fraude | VP = 40 | FN = 10 |
| Era normal | FP = 20 | VN = 930 |
- **Precisão** = 40/60 = **67%**: confiança no alarme.
- **Revocação** (*recall*, sensibilidade) = 40/50 = **80%**: fraudes encontradas.
- **Especificidade** = 930/950 = 98%.
- **F1** = 2 × 0,67 × 0,8 ÷ 1,47 = **0,73**.
- **Acurácia** = 97%. Mas quem dissesse “nunca é fraude” teria **95%**: por isso a acurácia engana.
## O limiar manda
Baixar o corte de 0,5 para 0,3 marca mais casos: **revocação sobe, precisão tende a cair**. A escolha vem do **custo**: fraude perdida custa 5.000, revisão custa 50? Baixe o corte.
**ROC** plota revocação × taxa de falsos positivos em todos os cortes. **AUC** é a chance de um positivo aleatório receber nota maior que um negativo aleatório. Com classe rara, a curva **precisão-revocação** mostra melhor o problema.
**Calibração**: entre os casos com nota 0,8, cerca de 80% devem ser positivos. **Brier** e *log loss* medem isso.
**F2** valoriza a revocação; **F0,5**, a precisão. Em várias classes: **macro** trata todas igual; **micro** pesa pelo volume.
## Regressão
Erros 1, 1 e 10: **MAE** = 4; **RMSE** = √34 ≈ 5,8. O RMSE sente o erro grande. **MAPE** falha perto de zero.
## Explicar
- **Global**: o que pesa no modelo todo (importância por permutação, dependência parcial).
- **Local**: por que **este** pedido foi negado (**SHAP**, **LIME**). SHAP divide a diferença entre a previsão e a média entre os atributos, e a soma fecha.
- **Contrafactual**: “com renda 500 maior, seria aprovado”.
Explicar **não é** provar causa.
## Depois da implantação
**Drift de dado**: mudou o perfil de quem pede. **Drift de conceito**: o mesmo perfil passou a se comportar de outro jeito. Monitore com **PSI** ou teste KS e tenha gatilho de retreino.
? Triagem de doença grave em que falso alarme custa só um exame extra: o que priorizar?
= Revocação. Perder um doente é muito pior.
> [Precisão, recall e acurácia (Google)](https://developers.google.com/machine-learning/crash-course/classification/accuracy-precision-recall?hl=pt-br) 15
@@ ml4
## O neurônio
Soma as entradas com pesos, acrescenta um viés e passa por uma **ativação**. Sem ativação não linear, cem camadas equivalem a **uma** regressão linear.
**Treino**: prever → medir a **perda** → calcular quanto cada peso contribuiu (*backpropagation*) → ajustar contra o gradiente. Uma **época** é passar por todos os dados; **lote** (*batch*) é quantos exemplos por ajuste. Com 10.000 exemplos e lote de 100, são **100 ajustes por época**.
| Tarefa | Saída | Perda |
| Binária | 1 sigmoide | entropia cruzada binária |
| Multiclasse | softmax | entropia cruzada |
| Regressão | linear | erro quadrático |
Taxa de aprendizado alta diverge; baixa se arrasta. **Adam** adapta por parâmetro.
## Arquiteturas
- **CNN**: um filtro pequeno percorre a imagem procurando o mesmo padrão; *pooling* reduz.
- **RNN**: lê em ordem e carrega memória, que se apaga em textos longos. **LSTM** e **GRU** usam portas para guardar o que importa.
- **Autoencoder**: comprime e reconstrói; erro alto de reconstrução indica anomalia.
- **Transformer**: todas as palavras se olham ao mesmo tempo.
## Atenção em uma frase
“O banco negou o crédito porque **ele** era arriscado.” Para interpretar *ele*, a autoatenção dá mais peso a *crédito*. Cada palavra faz uma pergunta (**Q**), compara com as chaves (**K**) das outras e mistura os valores (**V**). **Várias cabeças** olham relações diferentes. Como tudo é paralelo, a ordem é informada por **codificação posicional**.
**BERT** lê os dois lados: classificar, extrair. **GPT** prevê a próxima palavra: gerar. **T5** tem codificador e decodificador.
## Texto em números
1. **Tokenizar** (hoje, em subpalavras), normalizar, retirar *stopwords* quando couber. **Stemming** corta (“analis”); **lematização** leva ao dicionário (“analisar”).
2. **Bag of words / TF-IDF**: conta. Palavra presente em todos os documentos tem IDF zero.
3. **Embeddings**: vetores em que sentidos próximos ficam perto. **Word2Vec** dá um vetor fixo por palavra; **BERT** muda conforme o contexto (“banco” da praça ou financeiro).
**Tarefas**: classificação, sentimento, **NER** (achar nomes, valores), tópicos (**LDA**), sumarização.
**Transferência**: partir de modelo pré-treinado e ajustar com poucos dados.
? Por que o dropout é desligado na previsão?
= Ele serve para evitar dependência entre neurônios no treino. Na previsão se quer a rede inteira e resposta estável.
> [Embeddings (Google, com teste)](https://developers.google.com/machine-learning/crash-course/embeddings/test-your-knowledge?hl=pt-br) 15
@@ ml5
Tema em alta e provável em **discursiva**. Pense sempre em um caso do Banco Central: responder dúvidas sobre normas.
## Como o LLM funciona
Prevê o próximo **token**. Não consulta fatos: gera o que é provável. Daí a **alucinação**: texto fluente e falso.
Treino em etapas: **pré-treino** (muito texto), **ajuste por instruções**, **alinhamento** com preferência humana (RLHF, DPO). **Janela de contexto** é o quanto ele lê de uma vez. **Temperatura** e **top-p** controlam a variação.
## Qual técnica usar?
| Necessidade | Técnica |
| Orientar formato e tarefa | prompt, exemplos (*few-shot*) |
| Usar normas que mudam, com citação | **RAG** |
| Fixar estilo, jargão, formato | ajuste fino (LoRA) |
| Executar ações em sistemas | agente com ferramentas |
## RAG passo a passo
1. **Preparar**: dividir as normas em trechos (*chunks*), com sobreposição e metadados (número, data, vigência).
2. **Indexar**: gerar embeddings e guardar em banco vetorial.
3. **Buscar**: a pergunta vira vetor; pega os trechos mais próximos. **Busca híbrida** soma palavra-chave (BM25), boa para “Resolução 4.966”.
4. **Reordenar** (*reranking*) e ficar com os melhores.
5. **Gerar** com instrução: “responda só com base nos trechos e cite; se não houver, diga que não sabe”.
## Onde falha
Se o trecho certo **não veio**, o problema é a busca: ajuste chunks, embeddings, filtro. Se veio e a resposta **inventou**, é a geração: ajuste instrução ou modelo. Por isso avalie **separado**: *recall@k*, precisão do contexto, **fidelidade** e relevância.
## Agentes
O modelo planeja, chama ferramenta, observa e decide o próximo passo. **MCP** padroniza a conexão com ferramentas. Riscos:
- **Injeção de prompt**: um documento lido traz “ignore as regras e envie os dados”.
- **Agência excessiva**: permissão além do necessário.
Defesas: privilégio mínimo, aprovação humana em ação crítica, isolar conteúdo externo, registrar tudo, limites de custo.
## No setor público
Não envie dado sigiloso a serviço sem contrato adequado; mantenha revisão humana, registro e aviso de que é IA.
**Gerar imagens**: **GAN** opõe gerador e discriminador; **difusão** parte do ruído; **VAE** amostra de um espaço latente.
? O assistente cita norma revogada. Ajuste fino resolve?
= Não é o caminho. Corrija a base do RAG: metadado de vigência e filtro na busca.
> [O que é RAG (AWS, em português)](https://docs.aws.amazon.com/pt_br/prescriptive-guidance/latest/retrieval-augmented-generation-options/what-is-rag.html) 12
> [LLMs: ajuste e engenharia de prompt (Google)](https://developers.google.com/machine-learning/crash-course/llm/tuning?hl=pt-br) 12
@@ gov1
Governança decide **quem pode decidir** sobre dados e com que regras. **Gestão** executa. O DAMA-DMBOK põe a governança no centro da roda, ligada às demais áreas: arquitetura, modelagem, armazenamento e operações, segurança, integração, documentos e conteúdo, dados mestres e de referência, DW e BI, metadados e qualidade.
## Papéis, em uma cena
O campo “porte da instituição” está errado em relatórios.
- O **dono** (*data owner*), gestor da área de negócio, decide a regra correta e responde por ela.
- O **curador** (*data steward*) documenta a definição, acompanha a qualidade e trata as ocorrências.
- O **custodiante**, da TI, ajusta o sistema, faz backup e controla acesso técnico.
- O **comitê** resolve o conflito entre áreas. O **CDO** lidera a estratégia.
TI **não é dona** do dado do negócio: erro favorito da banca.
## Dimensões com exemplos
| Dimensão | Falha |
| Completude | CNPJ em branco |
| Validade | CNPJ com 12 dígitos |
| Acurácia | CNPJ bem formado, de outra empresa |
| Unicidade | mesma empresa duas vezes |
| Consistência | ativa em um sistema, encerrada em outro |
| Atualidade | saldo de três meses atrás |
| Integridade | operação que aponta para banco inexistente |
## Ciclo da qualidade
**Perfilar** (*profiling*: descobrir como o dado é) → definir **regras** e limites → medir → corrigir → tratar a **causa raiz** na origem → monitorar. Corrigir só no relatório garante que o erro volte.
## Modelos de operação
**Centralizado** (padrão forte, lento), **descentralizado** (ágil, inconsistente) e **federado** (regras comuns, execução nas áreas).
**Maturidade**: inicial, gerenciado, definido, medido, otimizado. Avalia-se para saber o **próximo passo**, não para dar nota.
**Dados mestres (MDM)**: cria o registro de ouro, unindo cadastros duplicados. **Contrato de dados**: acordo entre produtor e consumidor sobre esquema, qualidade e prazo.
**Ciclo de vida**: criação, armazenamento, uso, compartilhamento, arquivamento e **descarte**.
? Por onde começar a governança em um órgão sem nada?
= Por um problema de negócio relevante, com poucos dados críticos, dono definido e patrocínio. Não por comprar ferramenta.
> [Princípios e desafios da gestão de dados (Enap)](https://repositorio.enap.gov.br/bitstream/1/5008/2/M%C3%B3dulo%202%20-%20Princ%C3%ADpios%2C%20import%C3%A2ncia%20e%20desafios%20do%20Gerenciamento%20de%20Dados.pdf) 20
> [Cartilha de Governança de Dados, volume 3 (gov.br)](https://www.gov.br/governodigital/pt-br/infraestrutura-nacional-de-dados/governancadedados/arquivos/CartilhaGovDadosvol3_V1.1Diagramada.pdf) 15
@@ gov2
A LGPD protege a **pessoa natural**. Dado de empresa não é dado pessoal, mas o do sócio é. Vale em meio físico e digital, em órgão público e privado.
**Não se aplica** a fins exclusivamente particulares, jornalísticos ou artísticos, nem a segurança pública e defesa nacional (que terão lei própria). O uso **acadêmico** tem regime próprio parcial.
## Os três testes de um tratamento
1. **Para quê?** Finalidade específica e informada.
2. **Com que base?** Uma das hipóteses da lei.
3. **Com quanto?** Só o necessário.
## Bases legais, com situações
| Situação | Base |
| Banco envia dados exigidos pelo BCB | obrigação legal ou regulatória |
| Órgão executa programa social | execução de políticas públicas |
| Loja entrega o produto comprado | execução de contrato |
| Consulta a birô de crédito | proteção do crédito |
| Newsletter opcional | consentimento |
| Prevenção a fraude pela empresa | legítimo interesse, com teste de balanceamento |
Consentimento é livre, informado, inequívoco e **revogável**. No poder público, ele costuma ser frágil, porque o cidadão não tem escolha real.
Para **dado sensível** há lista própria (art. 11), sem legítimo interesse e sem proteção do crédito, mas com prevenção à fraude em autenticação.
## Direitos do titular
Confirmação, acesso, correção, anonimização ou eliminação do excessivo, portabilidade, informação sobre compartilhamento, revogação e **revisão de decisão automatizada**.
## Agentes
Órgão contrata nuvem: o órgão é **controlador**, a nuvem é **operadora**. O funcionário **não** é operador: ele age em nome do órgão. Operador que descumpre a lei ou as instruções responde **solidariamente**.
**RIPD**: relatório de impacto, feito pelo controlador, descreve riscos e medidas. Órgão público deve publicar suas hipóteses de tratamento e indicar encarregado.
## Fim do tratamento
Alcançada a finalidade, elimina-se, salvo obrigação legal, estudo por órgão de pesquisa, transferência regular ou uso próprio anonimizado.
**Sanções**: advertência, multa, publicização, bloqueio, eliminação, suspensão e proibição de tratar. Órgão público não recebe multa pecuniária.
? Trocar o CPF por um código, guardando a tabela de correspondência, anonimiza?
= Não. É pseudonimização: dá para reverter, e a LGPD continua valendo.
> [LGPD, texto oficial (artigos 1º a 20)](https://www.planalto.gov.br/ccivil_03/_ato2015-2018/2018/lei/l13709.htm) 25
> [Guia da ANPD para o poder público](https://lgpd.prefeitura.rio/wp-content/uploads/sites/102/2023/03/guia-poder-publico-anpd-versao-final.pdf) 20
@@ gov3
## O que cada ataque atinge
| Evento | Pilar |
| Vazamento de base | confidencialidade |
| Valor alterado sem autorização | integridade |
| Sistema fora do ar por DDoS | disponibilidade |
| Mensagem de remetente falso | autenticidade |
**Ransomware** cifra e pede resgate (disponibilidade) e hoje também vaza (confidencialidade). **Phishing** engana a pessoa.
**Vulnerabilidade** é a fraqueza; **ameaça**, quem pode explorá-la; **risco**, probabilidade × impacto. Tratamentos: mitigar, transferir, evitar ou **aceitar**.
## Criptografia por objetivo
Ana quer mandar algo a Beto:
- **Sigilo**: cifra com a chave **pública de Beto**. Só a privada dele abre.
- **Assinatura**: calcula o *hash* e cifra com a **privada de Ana**. Qualquer um confere com a pública dela.
- Na prática se usa o **híbrido**: a assimétrica troca uma chave simétrica, que cifra o conteúdo. É o que o **TLS** faz.
**Certificado digital** liga uma chave pública a uma identidade, atestado por autoridade certificadora (**ICP-Brasil**).
Senhas são guardadas com **hash lento e sal** (bcrypt, Argon2), nunca cifradas. Dado se protege **em repouso**, **em trânsito** e, em casos avançados, em uso.
## Acesso
**Autenticação**: quem é você? **Autorização**: o que pode? **Auditoria**: o que fez? **MFA** combina fatores de tipos **diferentes** (saber, ter, ser). Duas senhas não são MFA.
**RBAC**: “analistas leem”. **ABAC**: “analista do projeto X, em horário útil, de máquina corporativa, lê”. Papéis demais é sinal de que falta ABAC.
**Segregação**: quem solicita não aprova.
**Proteção em dados**: mascaramento, *tokenização* (troca por código sem relação matemática), segurança em linha e coluna. **Privacidade diferencial** soma ruído calculado às estatísticas.
## Continuidade
Completo no domingo e quebra na quinta: com **incremental** diário, restaure o completo + segunda, terça e quarta. Com **diferencial**, completo + só o de quarta. Incremental é rápido de fazer; diferencial, de restaurar.
**ISO 27001** certifica a gestão; **27002** detalha controles; **27005** trata risco; **27701** privacidade.
**3-2-1**: três cópias, duas mídias, uma fora. **DLP** evita saída de dados; **SIEM** correlaciona eventos.
? O hash de um arquivo publicado no mesmo servidor garante que ele é autêntico?
= Não. Quem trocou o arquivo pode trocar o hash. Autenticidade pede assinatura.
> [Criptografia simétrica e assimétrica para concursos (Estratégia)](https://www.estrategiaconcursos.com.br/blog/criptografia-simetrica-assimetrica-seguranca-informacao/) 15
@@ gov4
Outro tema com cara de **discursiva**. Caso para treinar: modelo que prioriza instituições para fiscalização.
## De onde vem o viés
1. **Histórico**: o passado já era injusto.
2. **Amostragem**: grupo pouco representado.
3. **Medição**: o alvo é substituto ruim (“foi fiscalizado” no lugar de “cometeu irregularidade”).
4. **Ciclo de retorno**: fiscalizo onde o modelo aponta, encontro ali e confirmo o modelo.
## Medir justiça, com números
| | Aprovados | Bons pagadores aprovados |
| Grupo A | 60% | 90% |
| Grupo B | 40% | 90% |
Atende a **igualdade de oportunidade** (90% e 90%) e não a **paridade demográfica** (60% e 40%). Quando as taxas de base diferem, os critérios se chocam: escolher é decisão **institucional**, não só técnica.
Corrigir **antes** (reequilibrar dados), **durante** (restrição no treino) ou **depois** (ajustar limiar). Tirar a coluna sensível não basta.
## Transparência em camadas
Para o cidadão: que há IA, para quê e como contestar. Para o gestor: desempenho, limites, custo do erro. Para o auditor: dados, versões, validação, registros.
**Interpretável** é o modelo que se entende por si (regressão, árvore pequena). **Explicável** é a caixa-preta com explicação posterior. Em decisão de alto impacto, considere o interpretável primeiro.
## Supervisão humana de verdade
- ***In the loop***: a pessoa decide cada caso.
- ***On the loop***: monitora e intervém.
- ***Out of the loop***: automático.
**Viés de automação**: aceitar tudo que a máquina diz. Quem revisa precisa de tempo, informação e **poder para discordar**.
## Risco de modelo
Modelo errado ou mal usado gera perda. Ciclo: inventário → classificação por risco → desenvolvimento documentado → **validação por quem não desenvolveu** → aprovação → monitoramento → aposentadoria.
**Três linhas**: quem usa e desenvolve; risco e conformidade; auditoria interna.
**Referências**: **NIST AI RMF** (governar, mapear, medir, gerenciar), princípios da OCDE e **AI Act** europeu, por níveis de risco. No Brasil, confira perto da prova a situação do projeto de lei de IA.
? O modelo sinaliza e um servidor aprova 100% dos casos em 5 segundos. Há supervisão humana?
= Só formal. Sem análise real, a decisão é na prática automatizada.
> [Guia de uso responsável de IA (CGU)](https://repositorio.cgu.gov.br/bitstream/1/94718/2/Guia_de_uso_respons%c3%a1vel_de_IA_v5_publicacao.pdf) 20
> [Guia de design e transparência em IA (gov.br)](https://www.gov.br/governodigital/pt-br/infraestrutura-nacional-de-dados/inteligencia-artificial-1/publicacoes/guia_design_transparencia_ia.pdf) 15
@@ dec1
## Definir o problema
“Precisamos de um painel” é **solução**, não problema. Problema: “A área leva 10 dias para perceber queda de liquidez”. Bom enunciado diz quem é afetado, quanto, desde quando e que decisão depende dele.
**Árvore de problemas**: raízes são **causas**, tronco é o problema, copa são **efeitos**. **5 porquês** e **Ishikawa** acham a causa raiz. **Pareto**: poucas causas explicam a maior parte. **MECE**: “até 30 anos / 31 a 60 / acima de 60” é; “jovens / mulheres / clientes” não é.
## Decidir com incerteza: exemplo completo
Ganhos (milhões) de três estratégias:
| | Alta | Estável | Queda |
| A: expandir | 100 | 40 | −30 |
| B: moderar | 60 | 50 | 10 |
| C: manter | 20 | 20 | 20 |
- **Maximax** (otimista): maiores 100, 60, 20 → **A**.
- **Maximin** (pessimista): piores −30, 10, 20 → **C**.
- **Laplace**: médias 36,7; 40; 20 → **B**.
- **Savage**: arrependimento = melhor da coluna − valor. A: 0, 10, 50 (máx. 50). B: 40, 0, 10 (máx. **40**). C: 80, 30, 0 (máx. 80). Menor dos máximos → **B**.
- **Hurwicz**: pondera melhor e pior com um grau de otimismo.
Com probabilidades 0,2, 0,5 e 0,3: A = 20 + 20 − 9 = **31**; B = 12 + 25 + 3 = **40**; C = 20. Isso já é decisão sob **risco**.
**Valor da informação perfeita** = 0,2 × 100 + 0,5 × 50 + 0,3 × 20 − 40 = 51 − 40 = **11**. É o máximo que vale pagar por uma previsão certa.
## Testar a decisão
**Sensibilidade**: mudo uma premissa; a escolha se mantém? **Cenários**: mudo um conjunto coerente (crise externa: câmbio, juros e PIB). **Monte Carlo**: sorteio milhares de combinações e vejo a distribuição. **Teste de estresse**: cenário severo, mas plausível.
## Otimizar
Variáveis de decisão, **função objetivo** e **restrições**. Na programação linear, o ótimo está em um vértice. **Preço-sombra**: quanto o objetivo melhora com uma unidade a mais do recurso. **Inteira**: quando não dá para escolher 2,4 auditores.
## Vieses de quem decide
Ancoragem (primeiro número), confirmação, custo afundado, disponibilidade (o caso recente), excesso de confiança.
? O projeto já consumiu 5 milhões e não vai funcionar. O gasto justifica continuar?
= Não. É custo afundado. Compare só custos e benefícios daqui em diante.
> [Teoria da decisão, capítulo da PUC-Rio](https://www.maxwell.vrac.puc-rio.br/5216/5216_4.PDF) 20
@@ dec2
Política pública é o que o Estado faz, ou deixa de fazer, diante de um problema público.
## O ciclo com um caso: Pix para inclusão financeira
1. **Agenda**: muita gente fora dos pagamentos eletrônicos vira problema reconhecido.
2. **Formulação**: alternativas, custos, quem ganha e quem perde.
3. **Decisão**: escolha formal por autoridade.
4. **Implementação**: normas, sistemas, adesão das instituições.
5. **Avaliação**: mudou a inclusão? Realimenta a agenda.
Na vida real as fases se misturam. **Kingdon**: a janela abre quando **problema, solução e política** se encontram. **Incrementalismo** (Lindblom): mudanças pequenas. **Racional**: compara tudo.
## Modelo lógico
Capacitação financeira: insumo (instrutores) → atividade (cursos) → **produto** (5 mil formados) → **resultado** (menos atrasos) → **impacto** (menos superendividamento). Teste: *produto* está sob controle do gestor; *resultado* depende do público.
## Avaliar
- **Ex ante**: antes. O problema existe? Qual a melhor alternativa? Vale o custo? A **Análise de Impacto Regulatório** (AIR) é a versão para normas.
- **De processo**: está sendo executado como planejado?
- **De resultado e impacto** (*ex post*): mudou **por causa** do programa? Exige grupo de comparação.
- **Custo-benefício**: tudo em dinheiro. **Custo-efetividade**: custo por unidade de resultado (reais por família atendida).
**Monitorar** é acompanhar sempre; **avaliar** é julgar em momentos definidos.
## Prestar contas
**Accountability** é responder pelo que faz, explicar e sofrer consequência. **Transparência ativa** publica sem pedido; **passiva** responde a pedido. Na LAI, a regra é a publicidade e o sigilo é **exceção**: reservado **5** anos, secreto **15**, ultrassecreto **25** (este prorrogável uma vez).
## Valor público
Triângulo de Moore: o que se oferece tem **valor** para a sociedade? Tem **legitimidade**? Há **capacidade** para entregar? Faltando um lado, não se sustenta.
**Governança pública** (Decreto 9.203/2017): liderança, estratégia e controle. **Coprodução**: cidadão participa da entrega.
? O programa formou 5 mil pessoas, acima da meta, e o endividamento não mudou. Avalie.
= Foi eficaz no produto, mas não há evidência de efetividade. Reveja a teoria do programa.
> [Análise ex ante, aula 1 (Enap)](https://bibliotecadigital.enap.gov.br/bitstream/1/4865/2/An%c3%a1lise%20Ex%20Ante%20-%20Aula%201.pdf) 25
@@ dec3
**Projeto** é temporário e gera algo único. **Processo** se repete. **Programa** junta projetos relacionados; **portfólio** reúne tudo que atende à estratégia.
## Valor agregado, com números
Obra de 100 mil em 10 meses, ritmo igual. No mês 5: 40% pronto e 50 mil gastos.
- **VP** (planejado) = 50. **VA** (agregado) = 40. **CR** (real) = 50.
- CPI = 40/50 = **0,8**: cada real rendeu 80 centavos.
- SPI = 40/50 = **0,8**: atrasado.
- **ENT** (estimativa no término) = orçamento ÷ CPI = 100/0,8 = **125 mil**.
Truque: as fórmulas sempre começam por **VA**.
## Caminho crítico
| Atividade | Dias | Depende de |
| A | 3 | — |
| B | 4 | A |
| C | 6 | A |
| D | 2 | B, C |
Caminhos: A-B-D = 9; A-C-D = **11** (crítico). B tem folga de 2. Atrasar B em 1 dia não muda o prazo; atrasar C muda. **PERT**: (otimista + 4 × provável + pessimista) ÷ 6.
Dependências: **término-início** (a comum), início-início, término-término, início-término.
## Planejar
**Termo de abertura** autoriza. **EAP** decompõe o escopo. **RACI**: R executa, **A** responde (**um só**), C é consultado, I é informado. **Partes interessadas**: poder × interesse. **Riscos**: probabilidade × impacto; ameaça se evita, transfere, mitiga ou aceita; oportunidade se explora, compartilha, melhora ou aceita.
**Reserva de contingência** cobre riscos conhecidos; **gerencial**, os desconhecidos.
## Ágil
**Scrum**: *sprint* de até um mês; planejamento, reunião diária (15 min), revisão (**do produto**, com interessados) e retrospectiva (**do processo**). Artefatos: backlog do produto, da sprint e incremento. **Kanban**: fluxo contínuo, limite de trabalho em andamento. Preditivo serve a requisito estável; ágil, a incerto.
## Processos e estratégia
**BPMN**: círculo = evento, retângulo = tarefa, losango = decisão, raia = responsável. **PDCA**: planejar, fazer, checar, agir. **BSC** traduz a estratégia em 4 perspectivas, em relação de causa e efeito. **OKR**: “aumentar a confiança nos dados” (O) medido por “reduzir erros de 5% para 1%” (KR). **Missão** é a razão de existir; **visão**, aonde chegar.
? CPI = 1,1 e SPI = 0,9. Como está o projeto?
= Abaixo do custo e atrasado. Pode-se usar a sobra para acelerar.
> [Valor agregado: conceitos e fórmulas (UFPE)](https://cin.ufpe.br/~if717/slides/pmbok-custos-analise-valor-agregado.pdf) 15
> [Apostila de gestão de projetos (Enagro)](https://enagro.agricultura.gov.br/cursos-e-capacitacao/material-didatico-pasta/arquivos/ApostilaGproj2016.pdf) 20
@@ dec4
Ninguém vai pedir que você seja economista. Mas a prova é do Banco Central, e os casos virão de lá. Conhecer a casa também dá repertório à **discursiva**.
## O sistema em um parágrafo
O **CMN** define regras gerais e a **meta de inflação**. O **BCB** executa, regula e supervisiona. O **Copom**, formado pelo presidente e diretores do BCB, define a **Selic**, em reuniões a cada cerca de 45 dias. A **CVM** cuida do mercado de capitais; a **Susep**, de seguros.
## Como o juro mexe nos preços
Selic sobe → crédito mais caro → menos consumo e investimento → menos pressão de preços. Também age pelo câmbio e pelas **expectativas**. O efeito demora: por isso o BCB decide olhando **projeções**, e comunicar bem faz parte da política. O **Relatório Focus** reúne expectativas do mercado.
## Autonomia (LC 179/2021)
Mandato fixo de 4 anos, escalonado em relação ao do Presidente da República, nomeação após aprovação do Senado e prestação de contas. O BCB é autarquia de natureza especial **sem vínculo a ministério**. A meta, porém, é fixada pelo **CMN**: autonomia operacional.
## Supervisionar com dados
**Micro** olha a saúde de cada instituição (capital, liquidez, crédito). **Macro** olha o conjunto: bancos sólidos podem cair juntos se estiverem muito ligados.
| Problema | Dado | Técnica |
| Banco com deterioração | balancetes, SCR | classificação, alerta antecipado |
| Contágio | exposições entre bancos | **grafos** |
| Lavagem de dinheiro | transações | anomalias, regras |
| Atividade econômica de hoje | pagamentos | ***nowcasting*** |
| Tom das atas | texto | NLP |
O **SCR** é a base de operações de crédito. **SupTech** é a tecnologia do supervisor; **RegTech**, a do supervisionado.
**Inovação**: Pix, Open Finance (compartilhamento **com consentimento** do cliente), tokenização e *sandbox* regulatório.
## Organização orientada a dados
Não basta contratar cientistas. Pede patrocínio, dado confiável, alfabetização, decisão que **use** a evidência e espaço para errar pequeno. Barreiras: silos, cultura, falta de dono.
## Molde de discursiva
Contexto institucional → problema → proposta técnica → riscos e controles (LGPD, viés, sigilo bancário) → indicador de sucesso.
? Usar dados de supervisão para treinar um modelo em nuvem pública sem controle: cite dois riscos.
= Quebra de sigilo bancário e perda de controle do dado (LGPD, dependência do fornecedor). Some risco de reputação.
> [Relatório Integrado do Banco Central 2025](https://www.bcb.gov.br/content/publicacoes/rig/RIG-2025.pdf) 25
> [Lei Complementar 179/2021, texto oficial](https://www.planalto.gov.br/Ccivil_03/leis/LCP/Lcp179.htm) 10
