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

### 2.2. Entrada de Documentos (Upload Inteligente)
O usuário pode enviar o documento de 3 formas na mesma tela:
1. **Upload de Arquivo:** PDF (nativo ou escaneado) e DOCX.
2. **Foto / Imagem:** JPG, PNG ou captura direta pela câmera do celular (essencial para contratos impressos no balcão).
3. **Texto Colado:** Campo de texto livre para colar Termos de Uso ou mensagens de WhatsApp com regras de contratação.

### 2.3. Motor de Análise e Privacidade (Backend)
- **Anonimização Prévia (LGPD):** Antes de enviar o texto à API, uma camada de código mascara dados pessoais sensíveis (CPF, RG, telefone, e-mail) usando placeholders temporários, restaurando-os apenas na visualização final do usuário.
- **Processamento Multimodal:** Uso da API da Anthropic (Claude Sonnet) acoplada à Skill oficial (`analise-contratual.md`) com *Prompt Caching* ativo para reduzir custos.
- **Saída Estruturada (JSON):** A IA retorna os dados em formato JSON estrito para alimentar os componentes visuais da interface.
- **Auto-exclusão:** Arquivos originais enviados são apagados do servidor imediatamente após o processamento; apenas o relatório estruturado fica salvo no histórico do usuário (com opção de exclusão manual a qualquer momento).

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
| **2. Dashboard / Novo Envio** | Iniciar uma análise sem fricção | Área de arrastar arquivo / botão de câmera no celular / aba "Colar texto", contador de créditos disponíveis e histórico recente. |
| **3. Tela de Processamento** | Gerar percepção de valor durante a leitura | Barra de progresso animada com etapas reais (*"Lendo cláusulas..."*, *"Verificando sinais de texto genérico..."*, *"Cruzando com CDC e LGPD..."*). |
| **4. Tela de Resultado (Relatório)** | Entregar clareza e segurança | Os 6 blocos visuais descritos na seção 2.4, botão de exportar PDF limpo, botão de copiar perguntas e banner fixo de isenção de responsabilidade. |
| **5. Checkout / Planos** | Monetização | Compra simples de pacotes de créditos via PIX ou Cartão (integração Stripe ou Mercado Pago/AbacatePay). |

---

## 4. Regras de Negócio e Limites Técnicos
1. **Limite de Tamanho (MVP):** Máximo de 15 MB por arquivo e até 30 páginas por análise (evita estouro de tokens e custos inesperados).
2. **Validação de Legibilidade:** Se a foto enviada estiver borrada ou ilegível, o sistema deve interromper antes de gastar análise e pedir uma nova foto com melhor iluminação.
3. **Neutralidade Obrigatória:** O sistema **nunca** deve exibir frases como *"Recomendamos assinar"* ou *"Não assine"*. A interface sempre reforça: *"A decisão final é sua"*.
4. **Aviso Permanente:** Todo relatório exibido na tela ou exportado em PDF deve conter no rodapé: *"Análise informativa gerada por IA com base no texto fornecido. Não substitui consulta jurídica com advogado."*

---

## 5. Roadmap Sugerido de Construção
- **Fase 1 (Semana 1 - Core):** Configuração do projeto, parser de PDF/Imagem, integração com API do Claude + Skill XML + Schema JSON e tela de resultado funcional.
- **Fase 2 (Semana 2 - UX e Segurança):** Anonimização de CPF/dados via Regex, histórico do usuário, exportação do relatório em PDF e ajustes de responsividade mobile.
- **Fase 3 (Semana 3 - Comercialização):** Autenticação, controle de créditos (1 grátis + pagos), integração de pagamento (PIX/Cartão) e deploy em produção.
