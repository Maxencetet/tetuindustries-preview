/* Espace client — démo. Aucune requête réseau, aucun champ envoyé. */
(function(){
  var toast=document.createElement('div');toast.className='toast';toast.setAttribute('role','status');toast.setAttribute('aria-live','polite');document.body.appendChild(toast);
  var t;function say(m){toast.textContent=m;toast.classList.add('on');clearTimeout(t);t=setTimeout(function(){toast.classList.remove('on')},3600)}
  document.addEventListener('click',function(e){var b=e.target.closest('[data-demo]');if(!b)return;e.preventDefault();say(b.getAttribute('data-demo'))});
  document.querySelectorAll('form').forEach(function(f){f.addEventListener('submit',function(e){e.preventDefault()})});
  /* Connexion factice en deux temps */
  var s1=document.getElementById('step-mail'),s2=document.getElementById('step-code');
  if(s1&&s2){
    s1.addEventListener('submit',function(){s1.hidden=true;s2.hidden=false;var i=s2.querySelector('input');i&&i.focus()});
    var back=document.getElementById('back-mail');back&&back.addEventListener('click',function(){s2.hidden=true;s1.hidden=false});
    var cells=s2.querySelectorAll('.code input');
    cells.forEach(function(c,i){c.addEventListener('input',function(){c.value=c.value.replace(/\D/g,'').slice(0,1);if(c.value&&cells[i+1])cells[i+1].focus()});
      c.addEventListener('keydown',function(e){if(e.key==='Backspace'&&!c.value&&cells[i-1])cells[i-1].focus()})});
    s2.addEventListener('submit',function(){location.href='tableau-de-bord.html'});
  }
  /* Aperçu livrable */
  var dlg=document.getElementById('apercu');
  if(dlg&&dlg.showModal){
    document.querySelectorAll('[data-open]').forEach(function(b){b.addEventListener('click',function(){
      var src=document.getElementById(b.getAttribute('data-open'));
      dlg.querySelector('.dlg-body').innerHTML=src.innerHTML;dlg.querySelector('.dlg-t').textContent=b.getAttribute('data-title');dlg.showModal()})});
    dlg.addEventListener('click',function(e){if(e.target===dlg||e.target.closest('[data-close]'))dlg.close()});
  }
  /* Demande : ajout local seulement */
  var fq=document.getElementById('form-demande'),list=document.getElementById('mes-demandes');
  if(fq&&list){fq.addEventListener('submit',function(){
    var o=fq.querySelector('#d-objet').value.trim()||'Nouvelle demande',ty=fq.querySelector('#d-type').value;
    var li=document.createElement('li');li.className='card';
    li.innerHTML='<div class="card-h"><h3></h3><span class="st now">Reçue (démo)</span></div><p class="small muted"></p>';
    li.querySelector('h3').textContent=o;li.querySelector('p').textContent=ty+' · ajoutée dans votre navigateur seulement, rien n’a été envoyé.';
    list.prepend(li);fq.reset();say('Démo : la demande s’affiche ici, mais rien n’est envoyé.')})}
})();
/* Pot de miel (G1 03/12) : champ caché rempli = envoi ignoré (écouteur en capture, avant ceux du formulaire). */
document.addEventListener('submit',function(e){var h=e.target.querySelector('.hp input');if(h&&h.value){e.preventDefault();e.stopImmediatePropagation()}},true);
