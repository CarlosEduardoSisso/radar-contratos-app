# PRD — Radar de Contratos (MVP)

## 1. Visão Geral do Produto
- **Nome Provisório:** Radar de Contratos
- **Proposta de Valor:** Ferramenta web responsiva (Mobile-First) de proteção preventiva para consumidores e contratantes. Traduz contratos, minutas, termos de uso e políticas de privacidade do "juridiquês" para linguagem simples, aponta armadilhas, prazos, possíveis choques com a legislação brasileira e detecta textos genéricos/gerados por IA sem revisão.
- **Público-Alvo:** Pessoas físicas e pequenos contratantes prestes a fechar pacotes de serviços (academias, estética, reformas, cursos, eventos, planos) ou aceitar termos digitais.
- **Posicionamento Legal:** Ferramenta estritamente informativa e preventiva. Não presta consultoria jurídica nem substitui advogado; entrega dados claros para que o próprio usuário tome sua decisão.

---

## 2. Escopo do MVP (Funcionalidades Principais)

### 2.1. Autenticação e Gestão de Créditos
- Login rápido (E-mail/Senha ou Google OAuth).
- Modelo de monetização inicial: **Freemium / Créditos avulsos**:
  - **1 análise gratuita** (limitada a até 5 páginas) para o usuário testar o valor do produto.
  - **Pacotes de créditos** (ex: 5 análises ou passe mensal) liberando documentos maiores (até 30 páginas) e histórico salvo.

### 2.2. Entrada de Documentos
O usuário pode enviar o documento de 3 formas na mesma tela:
1. **Texto Colado:** Termos de Uso, contratos ou mensagens de WhatsApp com regras de contratação.
2. **Link:** Página pública de Termos de Uso, Política de Privacidade ou Cookies.
3. **Arquivo:** PDF com texto selecionável ou DOCX. O texto é extraído no próprio aparelho (o arquivo não é enviado) e o usuário pode conferi-lo antes da análise.

**Fora do MVP (evolução futura):** foto/imagem e PDF escaneado.

### 2.3. Motor de Análise e Privacidade
- **Anonimização Prévia (LGPD):** O servidor mascara CPF, RG, telefone e e-mail antes de enviar o texto à IA e restaura os dados apenas na exibição. CNPJ permanece visível. Nomes e endereços não são mascarados automaticamente; o RG é reconhecido quando precedido de "RG" ou "identidade".
- **IA:** API da Anthropic (Claude Sonnet 5.6) com *Prompt Caching*. *Migração pendente: a versão atual usa Gemini. Até a migração, usar apenas documentos fictícios.*
- **Saída Estruturada (JSON):** Formato estrito, validado no servidor (validação pendente).
- **Zero Retenção:** O arquivo original não sai do aparelho. No histórico, salvar apenas o relatório estruturado, com opção de exclusão.
- **Idiomas e alcance (planejado):** Aceitar documentos em português e inglês, com relatório em português. Havendo ligação com o Brasil, analisar pela lei brasileira. Sem ligação clara, apontar riscos práticos e avisar que a lei brasileira pode não se aplicar. Não há análise por leis estrangeiras.

### 2.4. Relatório Visual Interativo (O Diferencial do Produto)
Em vez de um "paredão de texto", o resultado é exibido em blocos visuais escaneáveis:
1. **Card de Resumo Executivo:** O que é o documento, quem está vendendo e o que está sendo entregue na prática.
2. **Selo de Qualidade e Origem (Detector de "Copia e Cola" / IA):**
   - Badge visual: 🟢 *Personalizado*, 🟡 *Modelo Genérico de Internet* ou 🔴 *Alerta: Gerado por IA / Copia e Cola sem revisão*.
   - Lista de evidências (máscaras como `[INSERIR CNPJ]`, nomes de outras empresas ou cláusulas desconexas com o serviço).
3. **Linha do Tempo de Prazos Críticos:** Cards destacados para duração/fidelidade, datas de pagamento/reajuste, aviso prévio de cancelamento e garantia.
4. **Radar de Pontos de Atenção e Ressalvas:** Lista expansível com multas, isenções de responsabilidade da empresa, uso de dados (LGPD) e taxas ocultas.
5. **Alertas de Inconsistências e Leis Brasileiras:** Contradições internas e possíveis conflitos com CDC, Código Civil ou LGPD.
6. **Botão "Copiar Perguntas para o Vendedor":** Lista pronta de 3 a 4 perguntas práticas que o usuário pode copiar com 1 clique e colar no WhatsApp da empresa antes de fechar negócio.

---

## 3. Mapa de Telas do MVP

| Tela | Objetivo | Elementos Principais |
| :--- | :--- | :--- |
| **1. Landing Page** | Converter visitantes em usuários | Proposta de valor clara, exemplo visual de análise, botão "Analisar meu 1º contrato grátis", aviso legal no rodapé. |
| **2. Dashboard / Novo Envio** | Iniciar uma análise sem fricção | Área de arrastar arquivo / abas "Colar texto", "Colar link" e "Arquivo", contador de créditos disponíveis e histórico recente. |
| **3. Tela de Processamento** | Gerar percepção de valor durante a leitura | Barra de progresso animada com etapas reais (*"Lendo cláusulas..."*, *"Verificando sinais de texto genérico..."*, *"Cruzando com CDC e LGPD..."*). |
| **4. Tela de Resultado (Relatório)** | Entregar clareza e segurança | Os 6 blocos visuais descritos na seção 2.4, botão de exportar PDF limpo, botão de copiar perguntas e banner fixo de isenção de responsabilidade. |
| **5. Checkout / Planos** | Monetização | Compra simples de pacotes de créditos via PIX ou Cartão (integração Stripe ou Mercado Pago/AbacatePay). |

---

## 4. Regras de Negócio e Limites Técnicos
1. **Limites:** Arquivo de até 15 MB; PDF de até 30 páginas; até 100.000 caracteres por análise (inclui DOCX, texto e link). Página lida por link: até 2 MB. Texto longo é recusado, nunca cortado.
2. **Legibilidade:** Arquivo sem texto, escaneado, com senha ou danificado é recusado antes da análise, sem gastar crédito. PDF parcialmente escaneado gera aviso com as páginas afetadas.
3. **Segurança do link:** Somente endereços públicos, conferidos também a cada redirecionamento.
4. **Neutralidade Obrigatória:** O sistema **nunca** recomenda assinar ou não assinar. Sempre reforça: *"A decisão final é sua"*.
5. **Aviso Permanente:** Todo relatório, na tela ou em PDF, contém no rodapé: *"Análise informativa gerada por IA com base no texto fornecido. Não substitui consulta jurídica com advogado."*

---

## 5. Roadmap
- [x] Proteção do link e limites de envio
- [x] Anonimização melhorada
- [x] Entrada por PDF e DOCX (foto retirada)
- [ ] Migração para o Claude, com resposta validada
- [ ] Documentos em inglês e de fora do Brasil
- [ ] Login, histórico, créditos e limite de requisições (Supabase)
- [ ] Exportação do relatório em PDF
- [ ] Pagamento por PIX e publicação
