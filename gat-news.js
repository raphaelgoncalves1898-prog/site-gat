/* GAT: inscrição no informativo semanal (rodapé de todas as páginas). Usa o mesmo Formspree do contato. */
(function(){
document.querySelectorAll('form.news').forEach(function(f){
  f.addEventListener('submit',function(e){
    e.preventDefault();
    var b=f.querySelector('button'),m=f.querySelector('[role=status]');
    b.disabled=true;m.textContent='';
    fetch('https://formspree.io/f/xeeykngl',{method:'POST',body:new FormData(f),headers:{Accept:'application/json'}})
      .then(function(r){if(!r.ok)throw 0;m.textContent='Inscrição recebida.';f.reset();})
      .catch(function(){m.textContent='A inscrição não foi enviada. Escreva para raphael@gat.adv.br.';})
      .finally(function(){b.disabled=false;});
  });
});
})();
