
// ======================================
// NEXO - SISTEMA DE INTERAÇÃO
// ======================================


// 1. LOCALIZAR OS ELEMENTOS DO HTML

const botaoExplorar = document.getElementById("explorar-btn");

const secaoCategorias = document.getElementById("categorias");


// 2. VERIFICAR SE OS ELEMENTOS EXISTEM

if (botaoExplorar && secaoCategorias) {

    // 3. DETECTAR O CLIQUE NO BOTÃO

    botaoExplorar.addEventListener("click", function(event) {

        event.preventDefault();

        // 4. DESLOCAR A PÁGINA ATÉ AS CATEGORIAS

        secaoCategorias.scrollIntoView({
            behavior: "smooth"
        });

    });

}