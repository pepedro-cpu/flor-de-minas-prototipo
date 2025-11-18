
function filtrarProdutos() {
  const termo = document.getElementById("campoBusca").value.toLowerCase();
  const produtos = document.querySelectorAll(".produto");

  produtos.forEach(produto => {
    const nome = produto.getAttribute("data-nome").toLowerCase();
    if (nome.includes(termo)) {
      produto.style.display = "block";
    } else {
      produto.style.display = "none";
    }
  });
}

document.getElementById("campoBusca").addEventListener("input", filtrarProdutos);

document.getElementById("btnBusca").addEventListener("click", filtrarProdutos);


document.getElementById("btnMaisVendidos").addEventListener("click", function () {
  const produtos = document.querySelectorAll(".produto");

  produtos.forEach(produto => {
    const nome = produto.getAttribute("data-nome").toLowerCase();
    if (nome.includes("margarida") || nome.includes("rosa") || nome.includes("noiva")) {
      produto.style.display = "block";
    } else {
      produto.style.display = "none";
    }
  });
});
