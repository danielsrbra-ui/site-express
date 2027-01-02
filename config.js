/* SITE EXPRESS: preencha entre as aspas e rode PUBLICAR.bat */
window.SITE_EXPRESS = {
  whatsapp: '5511912700674',   // só números, com 55 + DDD. Ex.: '5511912345678'
  email: '',      // e-mail que recebe os briefings. Ex.: 'contato@suaagencia.com.br'
  instagram: '',  // só o nome do perfil, sem @. Ex.: 'siteexpress'

  // CONTRATO: os botões dos planos só abrem o contrato com a razão social preenchida e contrato: true
  razaoSocial: 'PW2.COM COMERCIO VIRTUAL LTDA',
  contrato: true,

  // MEDIÇÃO: campo vazio não carrega nada. O aviso de cookies só aparece com analytics, googleAds ou pixelMeta preenchido
  cloudflare: '743d91b1d8a64e49983f7167c4fd833d',  // contagem de visitas sem cookies (não é senha)
  analytics: 'G-CS1XFFZZBJ',    // Google Analytics. Ex.: 'G-ABC123DEF4'
  googleAds: '',    // código do Google Ads. Ex.: 'AW-1234567890'
  conversoes: {     // rótulo de cada conversão: só a parte depois da barra em AW-123/RÓTULO
    whatsapp: '',   // toque que abre o WhatsApp
    briefing: '',   // briefing levado ao WhatsApp
    contrato: ''    // contrato aceito levado ao WhatsApp
  },
  pixelMeta: '1215405357714269',    // número do pixel da Meta. Ex.: '123456789012345'

  // BRIEFING: endereço que guarda as respostas e as fotos. Vazio = tudo só pelo WhatsApp
  receptor: 'https://siteexpress7.pages.dev',

  // ACEITE DIRETO (Instagram e Facebook): a página do contrato envia o aceite e mostra o botão do PagBank.
  // Só ligar com o sistema de pagamento pronto e o endereço dele preenchido, e rodar o montar.js
  aceiteDireto: false,
  pagamento: '',    // endereço https do sistema, sem /aceite no fim

  // ATENDIMENTO POR IA: mude para true só quando o robô do WhatsApp estiver respondendo, e rode o gerador
  robo: false,

  // DEPOIMENTOS: cole o link de cada post ou reel do Instagram (o perfil precisa ser público).
  // A seção aparece sozinha no site assim que houver o primeiro link. Exemplo:
  //   'https://www.instagram.com/p/ABC123/',
  //   'https://www.instagram.com/reel/XYZ789/',
  depoimentos: [
  ]
};
