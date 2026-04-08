const app = {
    // Utilities
    formatBRL: (value) => new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(value),
    formatDate: (dateString) => {
        const d = new Date(dateString);
        return `${d.getDate().toString().padStart(2, '0')}/${(d.getMonth()+1).toString().padStart(2, '0')}/${d.getFullYear()}`;
    },

    // Tool to convert formatted string back to float for calculations
    parseCurrency: (str) => {
        if(!str) return 0;
        if(typeof str === 'number') return str;
        return parseFloat(str.replace(/\./g, '').replace(',', '.'));
    },

    // Input Masks Setup
    initMasks: () => {
        // Names: Letters Only
        ['cli-nome', 'pj-nome'].forEach(id => {
            const el = document.getElementById(id);
            if(el) {
                el.addEventListener('input', function() {
                    // Only letters (including accents and spaces)
                    this.value = this.value.replace(/[^a-zA-ZáàãâéèêíïóôõöúçñÁÀÃÂÉÈÊÍÏÓÔÕÖÚÇÑ\s]/g, '');
                });
            }
        });

        // Number only: Prazo (Max 3 chars)
        ['cli-prazo', 'sim-meses'].forEach(id => {
            const el = document.getElementById(id);
            if (el) {
                el.maxLength = 3;
                el.addEventListener('input', function() {
                    this.value = this.value.replace(/\D/g, ''); // só dígitos
                });
            }
        });

        // Numeric + Dot for sim-taxa (ex: 1.8)
        const simTaxa = document.getElementById('sim-taxa');
        if(simTaxa) {
            simTaxa.addEventListener('input', function() {
                this.value = this.value.replace(/[^0-9.]/g, '');
            });
        }

        // CPF Formatter
        const cpfEl = document.getElementById('cli-cpf');
        if(cpfEl) {
            cpfEl.maxLength = 14;
            cpfEl.addEventListener('input', function() {
                let v = this.value.replace(/\D/g, '');
                if (v.length > 11) v = v.substring(0,11);
                v = v.replace(/(\d{3})(\d)/, '$1.$2');
                v = v.replace(/(\d{3})(\d)/, '$1.$2');
                v = v.replace(/(\d{3})(\d{1,2})$/, '$1-$2');
                this.value = v;
            });
        }

        // CNPJ Formatter
        const cnpjEl = document.getElementById('pj-cnpj');
        if(cnpjEl) {
            cnpjEl.maxLength = 18;
            cnpjEl.addEventListener('input', function() {
                let v = this.value.replace(/\D/g, '');
                if (v.length > 14) v = v.substring(0,14);
                v = v.replace(/^(\d{2})(\d)/, '$1.$2');
                v = v.replace(/^(\d{2})\.(\d{3})(\d)/, '$1.$2.$3');
                v = v.replace(/\.(\d{3})(\d)/, '.$1/$2');
                v = v.replace(/(\d{4})(\d)/, '$1-$2');
                this.value = v;
            });
        }

        // Currency Formatter
        const currencyIds = ['cli-renda', 'cli-divida', 'cli-valor', 'pj-ativo', 'pj-passivo', 'pj-patrimonio', 'pj-divida', 'sim-valor'];
        currencyIds.forEach(id => {
            const el = document.getElementById(id);
            if(el) {
                el.addEventListener('input', function() {
                    let v = this.value.replace(/\D/g, '');
                    if(!v) v = '0';
                    v = (parseInt(v, 10)/100).toFixed(2).toString();
                    v = v.replace('.', ',');
                    v = v.replace(/(\d)(?=(\d{3})+(?!\d))/g, '$1.');
                    if(v === '0,00' && this.value === '') v = ''; // prevent immediate 0,00 when empty
                    this.value = v;
                });
            }
        });
    },

    // SPA Routing
    switchScreen: (screenId) => {
        document.querySelectorAll('.screen').forEach(s => {
            s.classList.remove('view-active');
            s.classList.add('hidden');
        });
        const target = document.getElementById(screenId);
        target.classList.remove('hidden');
        target.classList.add('view-active');

        if(screenId === 'screen-dashboard') {
            app.loadHistory();
            document.querySelector('[data-target="dash-historico"]').click();
        }
    },

    initDashboardNav: () => {
        const navItems = document.querySelectorAll('.nav-item');
        const sections = document.querySelectorAll('.content-section');

        navItems.forEach(item => {
            item.addEventListener('click', () => {
                navItems.forEach(nav => nav.classList.remove('active'));
                item.classList.add('active');

                const targetId = item.getAttribute('data-target');
                sections.forEach(sec => sec.classList.remove('active'));
                document.getElementById(targetId).classList.add('active');
            });
        });
    },

    switchForm: (type) => {
        const btnPF = document.getElementById('btn-tab-pf');
        const btnPJ = document.getElementById('btn-tab-pj');
        const wrapPF = document.getElementById('wrapper-pf');
        const wrapPJ = document.getElementById('wrapper-pj');
        const resultDiv = document.getElementById('result-novo');

        resultDiv.classList.add('hidden');

        if (type === 'pf') {
            btnPF.className = 'btn-primary';
            btnPJ.className = 'btn-outline';
            wrapPF.style.display = 'block';
            wrapPJ.style.display = 'none';
        } else {
            btnPJ.className = 'btn-primary';
            btnPF.className = 'btn-outline';
            wrapPJ.style.display = 'block';
            wrapPF.style.display = 'none';
        }
    },

    performLogin: () => { app.switchScreen('screen-dashboard'); },
    logout: () => { app.switchScreen('screen-landing'); },

    dbKey: '@credfacil_historico2',
    getHistory: () => { return JSON.parse(localStorage.getItem(app.dbKey) || '[]'); },
    addHistory: (solicitacao) => {
        const h = app.getHistory();
        h.unshift(solicitacao);
        localStorage.setItem(app.dbKey, JSON.stringify(h));
        app.loadHistory();
    },
    loadHistory: () => {
        const h = app.getHistory();
        const tbody = document.getElementById('history-body');
        
        if(h.length === 0) {
            tbody.innerHTML = `<tr><td colspan="4" style="text-align:center;color:var(--text-muted)">Você ainda não possui solicitações registradas no portal de crédito.</td></tr>`;
            return;
        }

        tbody.innerHTML = h.map(item => `
            <tr>
                <td style="text-align: left;">${app.formatDate(item.date)}</td>
                <td style="text-align: left; font-weight:600;">${item.typeStr}<br><span style="color:var(--text-muted); font-size: 0.85rem; font-weight:400;">Contribuinte: ${item.docStr}</span></td>
                <td style="text-align: center; color:var(--text-main); font-weight:bold;">${app.formatBRL(item.valor)}</td>
                <td style="text-align: right;">
                    <span class="badge ${item.isApproved ? 'success' : 'danger'}">${item.statusStr}</span>
                </td>
            </tr>
        `).join('');
    },

    initNovoPedidoPF: () => {
        const form = document.getElementById('form-novo-pedido');
        const resultDiv = document.getElementById('result-novo');

        form.addEventListener('submit', (e) => {
            e.preventDefault();
            const nome = document.getElementById('cli-nome').value;
            const cpf = document.getElementById('cli-cpf').value;
            // Parse currency string back to real float values
            const renda = app.parseCurrency(document.getElementById('cli-renda').value);
            const divida = app.parseCurrency(document.getElementById('cli-divida').value || '0');
            const valor = app.parseCurrency(document.getElementById('cli-valor').value);
            const prazo = parseInt(document.getElementById('cli-prazo').value);

            const randomScore = Math.floor(Math.random() * (950 - 100 + 1)) + 100;
            const parcelaBase = valor / prazo;
            const margemTeorica = renda * 0.30;
            const margemLivreReal = margemTeorica - divida;

            let isApproved = true;
            let statusStr = 'PRÉ-APROVADO';
            let razaoGeral = 'Seu perfil atende completamente as rigorosas políticas fiduciárias Retail (PF) da CredFácil!';
            let breakdownHTML = '';

            const scoreStatus = randomScore >= 400 ? 'Suficiente' : 'Abaixo do Limiar de Aceitação';
            const scoreClass = randomScore >= 400 ? 'text-success' : 'text-danger';
            breakdownHTML += `<li style="margin-bottom:8px;"><i class="fa-solid fa-flag text-primary"></i> <strong>Score de Crédito PF (${randomScore}):</strong> <span class="${scoreClass}">${scoreStatus}</span>.<br>${randomScore < 400 ? 'Detectamos bloqueios ou Score baixo nas instituições normativas de proteção de crédito.' : 'A pontuação nos birôs é excelente e viabiliza a negociação.'}</li>`;

            let crmStatus = ''; let crmClass = ''; let detailCRM = '';
            
            if (parcelaBase > margemTeorica) {
                crmStatus = 'Reprovado (CRM Base)'; crmClass = 'text-danger';
                detailCRM = `A parcela estipulada de Locação (R$ ${app.formatBRL(parcelaBase)}) excede a lei limitativa de 30% da sua Renda Comprovada (Renda Livre legal: R$ ${app.formatBRL(margemTeorica)}).`;
                isApproved = false;
            } else if (parcelaBase > margemLivreReal) {
                crmStatus = 'Reprovado (Restrição por Dívidas)'; crmClass = 'text-danger';
                detailCRM = `Sua aprovação de CRM genérica passou, contudo cruzamos seus relatórios de despesas (R$ ${app.formatBRL(divida)}). A Margem Residual Livre após dívidas é de apenas R$ ${app.formatBRL(margemLivreReal)}, o que impossibilita abater parcelas de R$ ${app.formatBRL(parcelaBase)}.`;
                isApproved = false;
            } else {
                crmStatus = 'Aprovado (Adequabilidade Saudável)'; crmClass = 'text-success';
                detailCRM = `Você dispõe de uma margem descontada limpa e residual de R$ ${app.formatBRL(margemLivreReal)}, absolutamente compatível para absorver mensalidades avaliadas em R$ ${app.formatBRL(parcelaBase)}.`;
            }
            breakdownHTML += `<li><i class="fa-solid fa-scale-balanced text-primary"></i> <strong>Saúde Financeira e Margem:</strong> <span class="${crmClass}">${crmStatus}</span>.<br>${detailCRM}</li>`;

            if (randomScore < 400) isApproved = false;

            if (!isApproved) {
                statusStr = 'CRÉDITO RECUSADO';
                razaoGeral = 'A concessão fiduciária foi barrada nesta tentativa dadas as diretrizes macroprudenciais expostas no diagnóstico transversal:';
            }

            app.addHistory({
                date: new Date().toISOString(),
                typeStr: 'Linha Pessoal Empréstimo',
                docStr: cpf, valor: valor, prazo: prazo,
                isApproved: isApproved, statusStr: statusStr
            });

            resultDiv.classList.remove('hidden');
            resultDiv.style.borderLeftColor = isApproved ? 'var(--success)' : 'var(--danger)';
            resultDiv.innerHTML = `
                <div class="result-header">
                    <h2>Raio-X de Decisão Digital Integral</h2>
                    <div class="badge-lg ${isApproved ? 'success' : 'danger'}">${statusStr}</div>
                </div>
                <div style="margin-bottom: 25px;">
                    <p style="color: var(--text-main); font-size: 1.05rem; line-height: 1.4;">Cliente <strong>${nome}</strong> (${cpf}).<br>${razaoGeral}</p>
                </div>
                <div class="detail-grid" style="grid-template-columns: 1fr;">
                    <div class="detail-item" style="display:block;">
                        <span class="label" style="display:block; margin-bottom:12px; font-weight:600; color:#fff;">Detalhamento Forense da Avaliação Funcional (Ao Vivo):</span>
                        <ul style="list-style-type: none; padding-left: 0; line-height: 1.6; color: var(--text-main); font-size:0.95rem;">
                            ${breakdownHTML}
                        </ul>
                    </div>
                </div>
            `;
            form.reset();
        });
    },

    initNovoPedidoPJ: () => {
        const form = document.getElementById('form-novo-pj');
        const resultDiv = document.getElementById('result-novo');

        form.addEventListener('submit', (e) => {
            e.preventDefault();
            const nome = document.getElementById('pj-nome').value;
            const cnpj = document.getElementById('pj-cnpj').value;
            // Parse currency string back
            const ativo = app.parseCurrency(document.getElementById('pj-ativo').value);
            const passivo = app.parseCurrency(document.getElementById('pj-passivo').value);
            const patrimonio = app.parseCurrency(document.getElementById('pj-patrimonio').value);
            const divida = app.parseCurrency(document.getElementById('pj-divida').value);
            const garantia = document.getElementById('pj-garantia').value;

            const liquidez = passivo === 0 ? 99 : (ativo / passivo);
            const endividamento = patrimonio === 0 ? 99 : (divida / patrimonio);

            let isApproved = true;
            let statusStr = 'LINHA CORPORATIVA LIBERADA';
            let razaoGeral = 'Os indicadores de Balanço foram processados e demonstram solidez financeira e mitigação apta ao fomento desta concessão corporativa.';
            let breakdownHTML = '';

            let liqStatus = ''; let liqClass = ''; let liqTxt = '';
            if(liquidez < 1.0) {
                liqStatus = 'Insolvência (Alerta Máximo)'; liqClass = 'text-danger'; 
                liqTxt = `O capital circulante ativo (R$ ${app.formatBRL(ativo)}) é incapaz de quitar de imediato obrigações passivas (R$ ${app.formatBRL(passivo)}). Isso desencadeia forte probabilidade de risco de ruptura sistêmica (Calote). Limite barrado pelo motor central de Risco (Crises Liquidez).`;
                isApproved = false;
            } else if (liquidez < 1.2) {
                liqStatus = 'Margem Restrita'; liqClass = 'text-warning';
                liqTxt = `A Empresa gira num modelo sensível (Liquidez: ${liquidez.toFixed(2)}x). Necessita supervisão.`;
            } else {
                liqStatus = 'Liquidez Forte (OK)'; liqClass = 'text-success';
                liqTxt = `Índice de ${liquidez.toFixed(2)}x aponta geração de caixa suficiente para manutenção das dívidas de giro corporativas.`;
            }
            breakdownHTML += `<li style="margin-bottom:8px;"><i class="fa-solid fa-chart-area text-primary"></i> <strong>Teste Ácido de Liquidez:</strong> <span class="${liqClass}">${liqStatus}</span>.<br>${liqTxt}</li>`;

            let endStatus = ''; let endClass = ''; let endTxt = '';
            if(endividamento > 1.0 && liquidez < 1.2) {
                endStatus = 'Alavancagem Máxima Recusada'; endClass = 'text-danger';
                endTxt = `Dívidas brutas (R$ ${app.formatBRL(divida)}) superam a totalidade do PL corporativo da conta capital. Negócio exposto.`;
                isApproved = false;
            } else {
                endStatus = 'Nível Patrimonial Saudável'; endClass = 'text-success';
                endTxt = `O endividamento percentual está equilibrado frente ao balanço e equity fornecido.`;
            }
            breakdownHTML += `<li style="margin-bottom:8px;"><i class="fa-solid fa-coins text-primary"></i> <strong>Alavancagem e Endividamento:</strong> <span class="${endClass}">${endStatus}</span>.<br>${endTxt}</li>`;

            let garStatus = ''; let garClass = ''; let garTxt = '';
            if(garantia === 'nenhuma') {
                garStatus = 'Falta do Mitigador do Risco da Operação'; garClass = 'text-danger';
                garTxt = `Você declarou operação desprovida de quaisquer Colaterais tangíveis na forma do '5Cs do Crédito'. Devido a volatilidade corporativa macroeconômica, não operamos carteiras despidas de lastro fiduciário (Garantia/Aval obrigatorios).`;
                isApproved = false;
            } else {
                garStatus = 'Mitigador de Perdas Fornecido'; garClass = 'text-success';
                garTxt = `A oferta de Aval Solidário Físico e/ou Alienação de Patrimônio enquadra a requisição à diretiva da instituição de proteger LGD (Loss Given Default).`;
            }
            breakdownHTML += `<li><i class="fa-solid fa-house-lock text-primary"></i> <strong>Colaterais e Garantias:</strong> <span class="${garClass}">${garStatus}</span>.<br>${garTxt}</li>`;

            if (!isApproved) {
                statusStr = 'NÃO APROVADO EMPRESARIALMENTE';
                razaoGeral = 'Após processamento dos demonstrativos de balanço e matrizes do Rating interno de riscos, identificamos barreiras crônicas ou fatais à expansão do contrato.';
            }

            app.addHistory({
                date: new Date().toISOString(),
                typeStr: 'Capital Operacional PJ',
                docStr: cnpj, valor: ativo, prazo: 0, 
                isApproved: isApproved, statusStr: statusStr
            });

            resultDiv.classList.remove('hidden');
            resultDiv.style.borderLeftColor = isApproved ? 'var(--success)' : 'var(--danger)';
            resultDiv.innerHTML = `
                <div class="result-header">
                    <h2>Raio-X de Análise Corporativa PJ (Balanço)</h2>
                    <div class="badge-lg ${isApproved ? 'success' : 'danger'}">${statusStr}</div>
                </div>
                <div style="margin-bottom: 25px;">
                    <p style="color: var(--text-main); font-size: 1.05rem; line-height: 1.4;">Sociedade: <strong>${nome}</strong> (${cnpj}).<br>${razaoGeral}</p>
                </div>
                <div class="detail-grid" style="grid-template-columns: 1fr;">
                    <div class="detail-item" style="display:block;">
                        <span class="label" style="display:block; margin-bottom:12px; font-weight:600; color:#fff;">Parecer Técnico (Rating Report):</span>
                        <ul style="list-style-type: none; padding-left: 0; line-height: 1.6; color: var(--text-main); font-size:0.95rem;">
                            ${breakdownHTML}
                        </ul>
                    </div>
                </div>
            `;
            form.reset();
        });
    },

    iniSimulator: () => {
        const formSim = document.getElementById('form-simulador');
        const resultSim = document.getElementById('result-sim');
        let chartInstance = null;

        formSim.addEventListener('submit', (e) => {
            e.preventDefault();
            // Parse strings back to numeric calculations
            const principal = app.parseCurrency(document.getElementById('sim-valor').value);
            const taxa = parseFloat(document.getElementById('sim-taxa').value) / 100;
            const meses = parseInt(document.getElementById('sim-meses').value);

            const parcela = principal * (taxa * Math.pow(1 + taxa, meses)) / (Math.pow(1 + taxa, meses) - 1);
            const montanteTotal = parcela * meses;
            const totalJuros = montanteTotal - principal;

            document.getElementById('kpi-parcela').innerText = app.formatBRL(parcela);
            document.getElementById('kpi-total').innerText = app.formatBRL(montanteTotal);
            document.getElementById('kpi-juros').innerText = app.formatBRL(totalJuros);

            let chartLabels = []; let chartDataPrincipal = []; let chartDataJuros = [];
            let saldoDevedor = principal;
            const tbody = document.getElementById('table-body');
            tbody.innerHTML = '';

            for(let i=1; i<=meses; i++){
                let jurosMes = saldoDevedor * taxa;
                let amortizacaoMes = parcela - jurosMes;
                saldoDevedor -= amortizacaoMes;
                if(saldoDevedor < 0) saldoDevedor = 0;

                if(i <= 60) {
                    tbody.innerHTML += `
                        <tr>
                            <td class="text-center" style="text-align:center">${i}</td>
                            <td style="text-align:right">${app.formatBRL(parcela)}</td>
                            <td style="text-align:right">${app.formatBRL(jurosMes)}</td>
                            <td style="text-align:right">${app.formatBRL(amortizacaoMes)}</td>
                            <td style="text-align:right">${app.formatBRL(saldoDevedor)}</td>
                        </tr>
                    `;
                }

                if(meses <= 60 || i % Math.ceil(meses/30) === 0 || i === meses){
                    chartLabels.push(`M${i}`);
                    chartDataPrincipal.push(amortizacaoMes);
                    chartDataJuros.push(jurosMes);
                }
            }

            resultSim.classList.remove('hidden');

            if(chartInstance) chartInstance.destroy();
            const ctx = document.getElementById('simChart').getContext('2d');
            Chart.defaults.color = '#94a3b8';
            Chart.defaults.font.family = 'Inter';

            chartInstance = new Chart(ctx, {
                type: 'bar',
                data: {
                    labels: chartLabels,
                    datasets: [
                        { label: 'Valor Amortizado', data: chartDataPrincipal, backgroundColor: '#6366f1', borderRadius: 2 },
                        { label: 'Juros Gerados', data: chartDataJuros, backgroundColor: '#ef4444', borderRadius: 2 }
                    ]
                },
                options: {
                    responsive: true, maintainAspectRatio: false,
                    interaction: { mode: 'index', intersect: false },
                    scales: {
                        x: { stacked: true, grid: { color: 'rgba(255,255,255,0.05)' } },
                        y: { stacked: true, grid: { color: 'rgba(255,255,255,0.05)' } }
                    }
                }
            });
        });
    }
};

document.addEventListener('DOMContentLoaded', () => {
    app.initMasks();
    app.initDashboardNav();
    app.initNovoPedidoPF();
    app.initNovoPedidoPJ();
    app.iniSimulator();
});
