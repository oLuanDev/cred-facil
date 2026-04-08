# 💳 CredFácil - Portal e Motor de Análise de Crédito Automático

Um ecossistema robusto "Single Page Application" de aprovação fiduciária construído totalmente em tecnologias nativas **(HTML/CSS/JS)**. Sem servidores, sem banco de dados complicados: puro Javascript processando regras financeiras complexas na hora.

## 🚀 Principais Features

- **Landing Page Magnética:** Layout imersivo inspirado nas maiores Fintechs, com animações 3D por CSS e Efeitos de Glassmorphism.
- **Motor de Regras Inteligente:** Possui cálculos separados para *Pessoa Física (PF)* e *Balanço Empresarial (PJ)*.
  - *PF:* Calcula Score Serasa Randômico + Comprometimento Máximo de Renda (CRM de 30%) descontando dívidas ativas.
  - *PJ:* Realiza *Teste Ácido de Liquidez*, *Nível de Alavancagem Mensal* e verifica mitigações por *Colaterais (Garantia/Aval)*.
- **UX Totalmente Transparente:** O robô devolve o resultado com um "Raio-X de Crédito", pontuando minuciosamente, via *bullet points*, os pilares do porque aprovou ou recusou o crédito.
- **Formulários Mascarados:** Máscaras financeiras robustas escritas *"do zero"* no Javascript, bloqueando textos indevidos e formatando ao digitar (R$, CPF, CNPJ, etc.).
- **Simulador de Parcelas Avançado (Price):** Gera Tabela de Amortização Price com renderização instantânea do gráfico de impacto (usando Chart.js).

---

## 🛠 Tecnologias Usadas

| Tecnologia        | Papel no Sistema                                              |
| ----------------- | ------------------------------------------------------------- |
| **HTML5**         | Semantização e estrutura modular das Telas                    |
| **Vanilla CSS**   | Sistema Visual Premium: Cores nativas, Grids, *Mesh Gradients*|
| **Vanilla JS**    | Inteligência de Negócio e Roteamento de Janelas (SPA)         |
| **Chart.js**      | Renderização do infográfico de barras                         |
| **LocalStorage**  | Simulação de Banco de Dados de Cache Interno Pessoal          |

---

## 💻 Como Rodar e Testar

Sendo totalmente *Serverless* e Nativo, o deploy ou uso diário é absurdamente simples:

1. Clone ou baixe este repositório no seu computador.
2. Dê um duplo clique no arquivo `index.html`.
3. Navegue entre PF, PJ e Simulador sem recarregamento de páginas!

*Desenvolvido por Antigravity / IA & Aluno*
