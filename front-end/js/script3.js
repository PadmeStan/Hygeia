

/*direciona os usuarios para as secoes abaixo da homepage*/

/*const linksHeader = document.querySelectorAll('[data-section]');

linksHeader.forEach(link => {
  link.addEventListener('click', (event) => {
    event.preventDefault();

    const secao = document.querySelector(
      `.${link.dataset.section}`
    );

    if (secao) {
      secao.scrollIntoView({
        behavior: 'smooth',
        block: 'start'
      });
    }
  });
});*/

/*menu responsivo*/


const linksHeader = document.querySelectorAll('[data-section]');

linksHeader.forEach(link => {
  link.addEventListener('click', (event) => {
    event.preventDefault();

    const secao = document.querySelector(
      `.${link.dataset.section}`
    );

    if (secao) {
      secao.scrollIntoView({
        behavior: 'smooth',
        block: 'start'
      });
    }

    menuContainer.classList.remove('ativo');
    document.body.classList.remove('sem-rolagem');
  });
});




/*const logo = document.querySelector('.logo');

if (logo) {
  logo.addEventListener('click', () => {
    setTimeout(() => {
      window.location.href = './homepage.html';
    }, 720);
  });
}*/



/*essa parte cuida do cabeçalho/header do site,
tanto a parte responsiva quanto a para desktop*/

const abrirSubsecoes = document.querySelectorAll('.abrir-subsecoes');
const desktop = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

abrirSubsecoes.forEach(item => {
  const menuPai = item.closest('nav');
  const card = menuPai.querySelector('.explorar-card');

  if (desktop) {
    item.addEventListener('mouseenter', () => {
      card.classList.add('ativo');
      item.classList.add('ativo');
    });

    item.addEventListener('mouseleave', (e) => {
      if (card.classList.contains('fixado')) return;

      if (e.relatedTarget !== card && !card.contains(e.relatedTarget)) {
        card.classList.remove('ativo');
        item.classList.remove('ativo');
      }
    });

    card.addEventListener('mouseleave', (e) => {
      if (card.classList.contains('fixado')) return;

      if (e.relatedTarget !== item && !item.contains(e.relatedTarget)) {
        card.classList.remove('ativo');
        item.classList.remove('ativo');
      }
    });

    item.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();

      const jaFixado = card.classList.contains('fixado');

      document.querySelectorAll('.explorar-card').forEach(c => c.classList.remove('fixado'));

      if (!jaFixado) {
        card.classList.add('ativo', 'fixado');
        item.classList.add('ativo', 'fixado');
      } else {
        card.classList.remove('ativo', 'fixado');
        item.classList.remove('ativo', 'fixado');
      }
    });

  } else {
    item.addEventListener('click', (e) => {
      e.preventDefault();
      const aberto = card.classList.contains('ativo');

      document.querySelectorAll('.explorar-card').forEach(c => c.classList.remove('ativo'));
      document.querySelectorAll('.abrir-subsecoes').forEach(btn => btn.classList.remove('ativo'));

      if (!aberto) {
        card.classList.add('ativo');
        item.classList.add('ativo');
      }
    });
  }
});

document.addEventListener('click', (e) => {
  document.querySelectorAll('.explorar-card.fixado').forEach(card => {
    if (!card.contains(e.target)) {
      card.classList.remove('ativo', 'fixado');
      const menuPai = card.closest('nav');
      if (menuPai) {
        const btn = menuPai.querySelector('.abrir-subsecoes');
        if (btn) btn.classList.remove('ativo', 'fixado');
      }
    }
  });
});
  
const menuHamburger = document.querySelector('.menu-hamburger');
const menuContainer = document.querySelector('.menu-container');
const menuClose = document.querySelector('.menu-open');

/*menuHamburger.addEventListener('click', () => {
  menuContainer.classList.add('ativo');
});

menuClose.addEventListener('click', () => {
  menuContainer.classList.remove('ativo');
});*/

menuHamburger.addEventListener('click', () => {
  menuContainer.classList.add('ativo');
  document.body.classList.add('sem-rolagem');
});

menuClose.addEventListener('click', () => {
  menuContainer.classList.remove('ativo');
  document.body.classList.remove('sem-rolagem');
});
  
const mobileOuTablet = window.matchMedia('(hover: none), (pointer: coarse)').matches;

if (mobileOuTablet) {
  document.documentElement.style.webkitTapHighlightColor = 'transparent';
  document.querySelectorAll('a, button, textarea, select').forEach(item => {
    item.style.webkitTapHighlightColor = 'transparent';
    item.style.outline = 'none';
    item.style.userSelect = 'none';
  });
}



/*cuida do envio do email no formulario do footer/rodapé*/

const formulario = document.getElementById("formNewsletter");
const email = document.getElementById("emailNewsletter");

formulario.addEventListener("submit", function (event) {
    event.preventDefault();

    if (!email.checkValidity()) {
        email.reportValidity();
        return;
    }

    const popover = document.createElement("div");

    popover.className = "api-popover";
    popover.innerHTML = `
        <div class="api-popover-conteudo">
            <span class="icone">
      <img src="./IMG/icones/HYGEIA-icone-de-email.png">
            </span>
            <h3>Inscrição realizada!</h3>
            <p>Seu e-mail foi enviado com sucesso.</p>
            <button>OK</button>
        </div>
    `;

    document.body.appendChild(popover);

    // Impede a rolagem da página
    document.body.classList.add("sem-rolagem");

    popover.querySelector("button").addEventListener("click", () => {
        popover.remove();

        // Libera a rolagem da página
        document.body.classList.remove("sem-rolagem");
    });

    email.value = "";
});