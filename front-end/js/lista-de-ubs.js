let mapaUBS = null;
let marcadoresUBS = [];
let infoWindowUBS = null;

window.initMapaUBS = function(){

  const elementoMapa =
    document.getElementById('mapaUBS');

  if(!elementoMapa){

    console.error(
      'Elemento #mapaUBS não encontrado.'
    );

    return;
  }


  if(typeof google === 'undefined'){

    console.error(
      'Google Maps não foi carregado.'
    );

    return;
  }


  mapaUBS =
    new google.maps.Map(
      elementoMapa,
      {
        center: {
          lat: -2.5307,
          lng: -44.3068
        },

        zoom: 11,

        mapTypeControl: false,
        streetViewControl: false,
        fullscreenControl: true
      }
    );


  infoWindowUBS =
    new google.maps.InfoWindow();


  if(
    typeof ubsList === 'undefined' ||
    !Array.isArray(ubsList)
  ){

    console.error(
      'A variável ubsList não foi encontrada ou não é um array.'
    );

    return;
  }


  criarMarcadoresUBS();

  criarListaUBS();

  configurarBuscaUBS();

  configurarLocalizacao();

};