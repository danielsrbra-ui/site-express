/* SITE EXPRESS 7: texto do contrato, planos e contas.
   REGRA: nunca edite uma versão que algum cliente já aceitou.
   Para mudar o texto, copie a versão inteira com um número novo e troque ATUAL.
   Assim o link de um contrato antigo continua abrindo o texto que o cliente aceitou. */
(function (raiz) {
  'use strict';
  var ATUAL = '1.4';
  var SOMAR_DOMINIO = true; // true: os R$ 40 entram por cima do preço do plano, só para quem registra domínio novo
  var DOMINIO = 40;
  var TAXA = 0.016; // só para a versão 1.0; desde a 1.1 quem define juros e parcelas é o PagBank

  var PLANOS = {
    essencial: { nome: 'Essencial Express', preco: 499, dias: 7, prazo: '7 dias corridos', rodadas: 1,
      itens: ['site de página única', 'construção feita primeiro para celular', 'botão de WhatsApp', 'configuração do certificado SSL', 'SEO inicial'] },
    profissional: { nome: 'Profissional Express', preco: 699, dias: 7, prazo: '7 dias corridos', rodadas: 1,
      itens: ['site de até 3 páginas', 'texto comercial', 'instalação do Pixel da Meta e do Google Analytics 4 (GA4)', 'formulário de contato', 'configuração do certificado SSL'] },
    institucional: { nome: 'Institucional Pro', preco: 999, dias: 7, prazo: '7 dias corridos', rodadas: 1,
      itens: ['site de até 5 páginas', 'design exclusivo', 'SEO e GEO (estrutura para o Google e para assistentes de IA)', 'painel para editar o conteúdo, com tutorial', 'configuração do certificado SSL'] },
    authority: { nome: 'Authority Corporate', preco: 1499, dias: 10, prazo: 'até 10 dias corridos', rodadas: 2,
      itens: ['site de até 8 páginas, mais blog', 'SEO avançado e GEO', 'integração com CRM', 'configuração do certificado SSL'] }
  };

  function reais(v) {
    var p = (Math.round(v * 100) / 100).toFixed(2).split('.');
    return 'R$ ' + p[0].replace(/\B(?=(\d{3})+$)/g, '.') + ',' + p[1];
  }
  function pagamento(preco, n) {
    if (n === 1) return { n: 1, parcela: preco, total: preco };
    var parcela = Math.round(preco * TAXA / (1 - Math.pow(1 + TAXA, -n)) * 100) / 100;
    return { n: n, parcela: parcela, total: Math.round(parcela * n * 100) / 100 };
  }
  function taxaAno() { return ((Math.pow(1 + TAXA, 12) - 1) * 100).toFixed(2).replace('.', ','); }
  // d.dom = valor do domínio somado ao preço (0 quando está incluso ou quando o cliente já tem domínio)
  function domSomado(tipo) { return SOMAR_DOMINIO && tipo === 'novo' ? DOMINIO : 0; }
  // oferta de fechamento (desde a 1.3): d.oferta = 'AAAA-MM-DD', só no plano profissional, pelo preço do essencial.
  // Não vale se a data for inválida ou se o aceite for de um dia posterior (horário de Brasília).
  function diaBr(iso) { return new Date(iso).toLocaleDateString('sv-SE', { timeZone: 'America/Sao_Paulo' }); }
  function temOferta(d) {
    var o = d.oferta;
    if (!o || d.plano !== 'profissional' || ['1.0', '1.1', '1.2'].indexOf(d.v) >= 0) return false;
    if (typeof o !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(o)) return false;
    var t = new Date(o + 'T12:00:00Z'); if (isNaN(t) || t.toISOString().slice(0, 10) !== o) return false;
    return !d.aceite || diaBr(d.aceite) <= o;
  }
  function precoSite(d) { return PLANOS[temOferta(d) ? 'essencial' : d.plano].preco; }
  function dataBr(o) { return o.split('-').reverse().join('/'); }
  function total(d) { return precoSite(d) + (d.dom || 0); }
  function textoPagamento(d) {
    if (d.v !== '1.0') return d.pag === 'cartao'
      ? 'parcelado no cartão de crédito, com juros e parcelas mostrados pelo PagBank antes de pagar'
      : reais(total(d)) + ' à vista, no Pix';
    var pg = pagamento(total(d), d.parcelas);
    if (pg.n === 1) return reais(pg.total) + ' à vista, no Pix';
    return pg.n + 'x de ' + reais(pg.parcela) + ' no cartão de crédito, total de ' + reais(pg.total) +
      ' (juros de 1,6% ao mês, ' + taxaAno() + '% ao ano)';
  }
  function dataHora(iso) {
    return new Date(iso).toLocaleString('pt-BR', { timeZone: 'America/Sao_Paulo', dateStyle: 'short', timeStyle: 'medium' }) + ' (horário de Brasília)';
  }

  var MODELOS = {};

  MODELOS['1.0'] = function (d, e) {
    var p = PLANOS[d.plano], pj = d.tipo === 'pj', c = [];
    var cliente = (pj ? 'Razão social: ' : 'Nome: ') + d.nome + '. ' + (pj ? 'CNPJ: ' : 'CPF: ') + d.doc + '. Endereço: ' + d.endereco +
      '. E-mail: ' + d.email + '. WhatsApp: ' + d.whats + '.' + (pj ? ' Representante: ' + d.resp + ', CPF ' + d.respCpf + '.' : '');

    c.push(['Partes', [
      'CONTRATADA: ' + e.razao + ', que usa o nome Site Express 7. CNPJ: ' + e.cnpj + '. Endereço: ' + e.endereco + '. WhatsApp: ' + e.whats + '.',
      'CLIENTE: ' + cliente]]);

    c.push(['O que está contratado', [
      'A CONTRATADA vai criar e publicar um site institucional para o CLIENTE, no plano ' + p.nome + '.',
      'O plano inclui: ' + p.itens.join('; ') + '.',
      (d.dom ? 'Também estão contratados o registro do domínio pelo primeiro ano, cobrado junto com o site (cláusulas 3 e 4), e ' : d.somar ? 'Também está contratada ' : 'Inclui também o registro do domínio pelo primeiro ano, como explicado na cláusula 4, e ') +
        (p.rodadas === 1 ? 'uma rodada de ajustes' : p.rodadas + ' rodadas de ajustes') + ' antes da publicação.',
      'Não estão incluídos: loja virtual, anúncios pagos, criação de logomarca, produção de fotos ou vídeos, caixas de e-mail, hospedagem, manutenção mensal e páginas além do limite do plano. Pedidos extras só começam depois de orçamento aceito por escrito, e podem mudar o prazo.']]);

    c.push(['Preço e pagamento', [
      (d.dom ? 'O preço do site é ' + reais(p.preco) + '. Somado ao registro do domínio, de ' + reais(d.dom) + ', o valor total à vista é ' + reais(total(d)) + '.' : 'O preço do plano é ' + reais(p.preco) + '.') + ' O CLIENTE escolheu pagar ' + textoPagamento(d) + '.',
      'O pagamento é feito por link ou código enviado pela CONTRATADA pelo WhatsApp informado neste contrato. No cartão, o valor final aparece na tela de pagamento antes da confirmação. Se for maior do que o informado aqui, o CLIENTE pode recusar, sem custo.',
      'O trabalho só começa depois da confirmação do pagamento.']]);

    c.push([d.somar ? 'Domínio' : 'Domínio incluso no plano', [
      (d.dominioTipo === 'novo'
        ? 'O CLIENTE pediu um domínio novo: ' + d.dominio + (d.dominio2 ? '. Segunda opção: ' + d.dominio2 : '') + '.'
        : 'O CLIENTE informou que já tem o domínio ' + d.dominio + ', que será usado no site.'),
      d.somar
        ? (d.dom ? 'O registro de um domínio .com.br no Registro.br custa ' + reais(d.dom) + ' por ano. O primeiro ano é pago pelo CLIENTE dentro do valor total da cláusula 3, e a CONTRATADA faz o registro.'
                 : 'Como o CLIENTE já tem domínio, não há registro novo a fazer nem cobrança de domínio.')
        : 'O registro de um domínio .com.br no Registro.br custa ' + reais(e.dominio) + ' por ano. O primeiro ano já está dentro do preço do plano, sem cobrança à parte.' +
          (d.dominioTipo === 'novo' ? '' : ' Como o CLIENTE já tem domínio, não há registro novo a fazer, e o preço do plano não muda.')
    ].concat(d.dominioTipo === 'novo' ? [
      'O domínio é registrado no CPF ou CNPJ do CLIENTE e pertence a ele. O registro depende de o nome estar livre. Se não estiver, o CLIENTE escolhe outro.',
      'A partir do segundo ano, a renovação é paga pelo CLIENTE direto ao Registro.br, pelo valor em vigor na época. Sem a renovação, o endereço pode sair do ar e ser perdido.'
    ] : [
      'O CLIENTE declara que tem direito de usar esse domínio e dará à CONTRATADA o acesso necessário para ligá-lo ao site. O domínio continua no nome do titular atual.',
      'Todas as renovações são pagas pelo CLIENTE. Sem a renovação, o endereço pode sair do ar e ser perdido.'
    ])]);

    c.push(['Hospedagem', [
      { propria: 'O CLIENTE vai usar hospedagem própria e dará à CONTRATADA o acesso necessário para publicar o site.',
        gerenciada: 'O CLIENTE tem interesse na hospedagem com manutenção da Site Express 7, opcional, de R$ 97,00 a R$ 147,00 por mês. Ela não faz parte deste preço: o valor e as condições serão combinados por escrito antes de qualquer cobrança.',
        decidir: 'O CLIENTE ainda vai decidir onde hospedar o site e precisa definir isso antes da publicação. Hospedagem não está incluída no preço do plano.' }[d.hospedagem],
      'O certificado SSL e a velocidade do site também dependem da hospedagem escolhida.']]);

    c.push(['Prazo de entrega', [
      'O prazo é de ' + p.prazo + '. Ele começa no dia útil seguinte ao último destes dois fatos: confirmação do pagamento e envio do formulário de briefing completo.',
      'O prazo fica parado enquanto a CONTRATADA esperar algo do CLIENTE, como informações, arquivos, acessos ou aprovação, e volta a contar quando receber. Também fica parado por falha de serviços de terceiros, como Registro.br e hospedagem, com aviso ao CLIENTE.',
      'Se a CONTRATADA atrasar por culpa dela, o CLIENTE pode combinar uma nova data ou cancelar e receber de volta tudo o que pagou.']]);

    c.push(['Responsabilidades do CLIENTE', [
      'Enviar informações verdadeiras e responder o briefing por completo.',
      'Ter direito de usar os textos, marcas, fotos e depoimentos que enviar, e responder por eles.',
      'Respeitar as regras da própria profissão ou setor sobre propaganda e revisar o conteúdo antes de aprovar.']]);

    c.push(['Ajustes, aprovação e entrega', [
      'Antes da publicação, o CLIENTE recebe um link de teste e envia os ajustes reunidos em uma única mensagem' +
        (p.rodadas === 1 ? '.' : ' por rodada, em até ' + p.rodadas + ' rodadas.') + ' Ajuste é correção do que foi combinado, e não um site novo ou outro estilo visual.',
      'Se o CLIENTE não responder ao link de teste em 5 dias úteis, a CONTRATADA envia um lembrete. Passados mais 5 dias úteis sem resposta, a versão de teste é considerada aprovada.',
      'A entrega acontece com a publicação do site ou, se faltar hospedagem, com o envio dos arquivos. Na entrega, o CLIENTE recebe os acessos.',
      'Por 90 dias depois da entrega, a CONTRATADA corrige sem custo os defeitos do trabalho dela. Alterações de conteúdo e problemas causados por terceiros ou por mudanças feitas pelo CLIENTE não entram. Os direitos dados por lei continuam valendo.']]);

    c.push(['Direito de arrependimento', [
      'Se o CLIENTE for consumidor, nos termos do Código de Defesa do Consumidor, pode desistir em até 7 dias corridos depois do aceite, sem explicar o motivo, e recebe de volta tudo o que pagou.',
      'Para desistir, basta escrever para o WhatsApp ' + e.whats + ' com o número deste contrato. A CONTRATADA confirma o recebimento do pedido e devolve o Pix ou pede o estorno à operadora do cartão imediatamente.',
      'Com a desistência, o site sai do ar e o CLIENTE não pode usar o material criado. O domínio já registrado continua sendo do CLIENTE.']]);

    c.push(['Cancelamento fora do prazo de arrependimento', [
      'O CLIENTE pode cancelar antes da entrega. O trabalho tem 7 etapas: briefing; textos e estrutura; design; construção; velocidade e SEO; ajustes; publicação. A CONTRATADA devolve um sétimo do preço do ' + (d.somar ? 'site' : 'plano') + ' por etapa ainda não iniciada' +
        (d.dom ? ', mais o valor do domínio, se ainda não registrado' : d.dominioTipo === 'novo' ? ', descontado o valor do domínio, se já registrado' : '') + '.',
      'Se o CLIENTE ficar 90 dias sem responder, a CONTRATADA pode encerrar o contrato, com aviso de 10 dias, e fazer a mesma devolução.',
      'Se uma parte descumprir o contrato e não corrigir em 10 dias depois de avisada, a outra pode encerrá-lo. Se a falha for da CONTRATADA, ela devolve o valor do que não entregou.']]);

    c.push(['Direitos sobre o site', [
      'Com o pagamento confirmado e a entrega feita, a CONTRATADA cede ao CLIENTE, sem custo extra, em definitivo e para uso no Brasil e no exterior, os direitos patrimoniais sobre o design, os textos e o código feitos para este site.',
      'Imagens de banco, fontes, programas e bibliotecas de terceiros seguem as licenças de cada um. A CONTRATADA pode continuar usando técnicas e componentes genéricos em outros projetos.',
      d.portfolio ? 'O CLIENTE autoriza a CONTRATADA a mostrar o site e o nome da empresa no portfólio e nas redes da Site Express 7. Pode retirar a autorização quando quiser, pelo WhatsApp.'
                  : 'O CLIENTE não autorizou o uso do site no portfólio da Site Express 7.']]);

    c.push(['O que não é garantido', [
      'A CONTRATADA não garante posição no Google ou em assistentes de IA, número de visitas, contatos ou vendas, porque isso depende de terceiros e do mercado.',
      'A CONTRATADA não responde por falhas de serviços de terceiros que ela não contratou nem controla. Nada neste contrato reduz os direitos que a lei dá ao consumidor.']]);

    c.push(['Dados pessoais (LGPD)', [
      'A CONTRATADA usa os dados deste contrato e do briefing para cumprir o contrato, registrar o domínio, cobrar, emitir documentos fiscais e se defender em processos. Só compartilha o necessário com Registro.br, meio de pagamento, WhatsApp, hospedagem e contabilidade.',
      'Os dados do contrato ficam guardados por 5 anos depois do fim dele, ou por mais tempo se a lei exigir. O titular pode pedir acesso, correção ou exclusão pelo WhatsApp ' + e.whats + '.',
      'Os dados que visitantes deixarem no site são de responsabilidade do CLIENTE. Se a CONTRATADA tiver acesso a eles, só os usa para prestar o serviço.']]);

    c.push(['Aceite eletrônico', [
      'As partes reconhecem como válido o aceite eletrônico deste contrato, nos termos do art. 10, § 2º, da Medida Provisória 2.200-2/2001.',
      'O CLIENTE aceita ao preencher os dados, marcar a concordância, digitar o nome e enviar o contrato pelo próprio WhatsApp. O contrato passa a valer quando a CONTRATADA confirma o recebimento pelo WhatsApp.',
      'O código de conferência ao final é calculado sobre o texto completo. Qualquer mudança no texto gera outro código.',
      'O CLIENTE declara ter 18 anos ou mais' + (pj ? ' e poderes para representar a empresa.' : '.')]]);

    c.push(['Foro', [
      'As partes tentarão resolver qualquer problema primeiro por conversa. Se não for possível, vale o foro do domicílio do CLIENTE, se ele for consumidor. Nos outros casos, vale o foro da cidade de São Paulo - SP, onde fica a sede da CONTRATADA.']]);

    return c;
  };

  // 1.1 (29/12/2026, decisão do Daniel): no cartão vale o valor mostrado pelo PagBank. Só muda a cláusula 3.
  MODELOS['1.1'] = function (d, e) {
    var c = MODELOS['1.0'](d, e), p = PLANOS[d.plano], cartao = d.pag === 'cartao';
    c[2] = ['Preço e pagamento', [
      (d.dom ? 'O preço do site é ' + reais(p.preco) + '. Somado ao registro do domínio, de ' + reais(d.dom) + ', o valor total à vista é ' + reais(total(d)) + '.'
             : 'O preço do plano, à vista, é ' + reais(p.preco) + '.') +
        (cartao ? ' O CLIENTE escolheu pagar parcelado no cartão de crédito, em um pagamento só para tudo.' : ' O CLIENTE escolheu pagar à vista, no Pix.'),
      'O pagamento é feito por link ou código do PagBank, enviado pela CONTRATADA pelo WhatsApp informado neste contrato.',
      (cartao ? 'No cartão' : 'Se o CLIENTE preferir o cartão na hora de pagar') + ', há juros de parcelamento. As opções de parcelas e os juros são os do PagBank. A tela de pagamento mostra o valor de cada parcela e o total antes da confirmação, e são esses os valores que o CLIENTE paga.',
      'Se não concordar com os valores mostrados, o CLIENTE pode ' + (cartao ? 'pagar à vista ou ' : 'manter o pagamento à vista ou ') + 'desistir antes de pagar, sem custo.',
      'O trabalho só começa depois da confirmação do pagamento.']];
    return c;
  };

  // 1.2 (01/01/2027, decisão do Daniel): sem plano mensal; a hospedagem é do CLIENTE, em nome dele. Mudam o item 2.4 e a cláusula 5.
  MODELOS['1.2'] = function (d, e) {
    var c = MODELOS['1.1'](d, e);
    c[1][1][3] = 'Não estão incluídos: loja virtual, anúncios pagos, criação de logomarca, produção de fotos ou vídeos, caixas de e-mail, hospedagem, manutenção depois da entrega e páginas além do limite do plano. Qualquer serviço extra é combinado à parte, só começa depois de orçamento aceito por escrito e pode mudar o prazo.';
    c[4] = ['Hospedagem', [
      'A hospedagem é o serviço que mantém o site no ar. Ela é contratada e paga pelo CLIENTE direto à empresa de hospedagem, em nome dele e com acesso próprio. O valor não está incluído no preço do plano.',
      d.hospedagem === 'propria'
        ? 'O CLIENTE informou que já tem hospedagem e dará à CONTRATADA o acesso necessário para publicar o site.'
        : 'O CLIENTE ainda vai contratar a hospedagem, e precisa fazer isso antes da publicação. A CONTRATADA pode sugerir uma empresa e orientar a contratação, sem custo, mas a escolha é do CLIENTE.',
      'A CONTRATADA publica o site nessa hospedagem. Depois da entrega, o CLIENTE deve trocar as senhas que compartilhou e cuidar da renovação. Se a hospedagem não for renovada, o site pode sair do ar.',
      'Este contrato não tem mensalidade a pagar à CONTRATADA.',
      'O certificado SSL e a velocidade do site também dependem da hospedagem escolhida.']];
    return c;
  };

  // 1.3 (01/01/2027, decisão do Daniel): oferta de fechamento. Sem oferta válida, o texto é igual ao da 1.2. Com ela, mudam a cláusula 3 e o item 10.1.
  MODELOS['1.3'] = function (d, e) {
    var c = MODELOS['1.2'](d, e), p = PLANOS[d.plano];
    if (!temOferta(d)) return c;
    c[2][1].splice(0, 1,
      'O preço normal do site no plano ' + p.nome + ' é ' + reais(p.preco) + '. Pela oferta de fechamento, o CLIENTE recebe esse plano completo e paga pelo site ' + reais(precoSite(d)) + ', o preço do plano ' + PLANOS.essencial.nome + '. ' +
        (d.dom ? 'Somado ao registro do domínio, de ' + reais(d.dom) + ', o' : 'O') + ' valor total à vista é ' + reais(total(d)) + '. O CLIENTE escolheu pagar ' +
        (d.pag === 'cartao' ? 'parcelado no cartão de crédito, em um pagamento só para tudo.' : 'à vista, no Pix.'),
      'A oferta vale para aceite enviado até as 23h59 de ' + dataBr(d.oferta) + ' (horário de Brasília). Depois disso, vale o preço normal, em um novo contrato.');
    c[9][1][0] = c[9][1][0].replace(/do preço do (site|plano) por etapa/, 'do valor cobrado pelo site nesta oferta (' + reais(precoSite(d)) + ') por etapa');
    return c;
  };

  // 1.4 (01/01/2027): o aceite também pode ser enviado pela própria página (clientes do Instagram e do Facebook). Mudam o item do pagamento na cláusula 3 e os itens 13.1 e 14.2.
  MODELOS['1.4'] = function (d, e) {
    var c = MODELOS['1.3'](d, e);
    function troca(k, de, para) {
      var i = c[k][1].findIndex(function (t) { return t.indexOf(de) >= 0; });
      if (i < 0) throw new Error('Trecho não encontrado: ' + de);
      c[k][1][i] = c[k][1][i].replace(de, para);
    }
    troca(2, 'enviado pela CONTRATADA pelo WhatsApp informado neste contrato', 'mostrado na página do contrato depois do aceite ou enviado pela CONTRATADA na conversa com o CLIENTE');
    troca(12, 'meio de pagamento, WhatsApp, hospedagem e contabilidade', 'meio de pagamento, aplicativos de mensagem, hospedagem, contabilidade e serviços de tecnologia que recebem e guardam o briefing e o contrato');
    troca(13, 'digitar o nome e enviar o contrato pelo próprio WhatsApp. O contrato passa a valer quando a CONTRATADA confirma o recebimento pelo WhatsApp.', 'digitar o nome e enviar o contrato à CONTRATADA, pelo próprio WhatsApp ou direto pela página do contrato. O contrato passa a valer quando a CONTRATADA confirma o recebimento, na conversa ou na própria página.');
    return c;
  };

  function montar(d, e) {
    var m = MODELOS[d.v]; if (!m) throw new Error('Versão de contrato desconhecida');
    return { titulo: 'Contrato de prestação de serviço: criação de site', numero: d.num,
      clausulas: m(d, e).map(function (x, i) { return { n: i + 1, titulo: x[0], itens: x[1] }; }),
      aceite: d.aceite ? (d.teste ? 'TESTE, SEM VALIDADE. ' : '') + 'Aceito eletronicamente por ' + d.assin + ' em ' + dataHora(d.aceite) + '.' : '' };
  }
  function texto(k) {
    return [k.titulo, 'Contrato nº ' + k.numero].concat(k.clausulas.map(function (c) {
      return c.n + '. ' + c.titulo + '\n' + c.itens.map(function (t, i) { return c.n + '.' + (i + 1) + '. ' + t; }).join('\n');
    }), [k.aceite]).join('\n\n');
  }

  function cpfOk(v) {
    var s = String(v).replace(/\D/g, ''); if (s.length !== 11 || /^(\d)\1+$/.test(s)) return false;
    for (var t = 9; t < 11; t++) { var q = 0; for (var i = 0; i < t; i++) q += +s[i] * (t + 1 - i); if ((q * 10 % 11) % 10 !== +s[t]) return false; }
    return true;
  }
  // aceita também o CNPJ com letras, emitido desde julho de 2026
  function cnpjOk(v) {
    var s = String(v).toUpperCase().replace(/[^0-9A-Z]/g, ''); if (!/^[0-9A-Z]{12}\d{2}$/.test(s) || /^(\d)\1+$/.test(s)) return false;
    for (var t = 12; t < 14; t++) { var q = 0, w = 2; for (var i = t - 1; i >= 0; i--) { q += (s.charCodeAt(i) - 48) * w; w = w === 9 ? 2 : w + 1; }
      var r = q % 11; if ((r < 2 ? 0 : 11 - r) !== +s[t]) return false; }
    return true;
  }

  var api = { ATUAL: ATUAL, SOMAR: SOMAR_DOMINIO, DOMINIO: DOMINIO, domSomado: domSomado, total: total, temOferta: temOferta, precoSite: precoSite, dataBr: dataBr, diaBr: diaBr, PLANOS: PLANOS, reais: reais, pagamento: pagamento, textoPagamento: textoPagamento, montar: montar, texto: texto, cpfOk: cpfOk, cnpjOk: cnpjOk };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else raiz.CONTRATO = api;
})(this);
