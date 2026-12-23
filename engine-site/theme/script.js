(function(){
  var $=function(s,r){return (r||document).querySelector(s)},$$=function(s,r){return [].slice.call((r||document).querySelectorAll(s))};
  var dialog=$('.site-dialog');
  function show(mode){
    if(!dialog)return;
    dialog.dataset.mode=mode;
    $('.dialog-top span',dialog).textContent=dialog.dataset[mode];
    $('.search-field',dialog).hidden=mode==='menu';
    var input=$('input',dialog);input.value='';filter();
    dialog.showModal();
    if(mode==='search')input.focus();
  }
  function filter(){
    var menu=dialog.dataset.mode==='menu',q=$('input',dialog).value.trim().toLowerCase(),n=0;
    $$('.dialog-links a',dialog).forEach(function(a){
      var hit=menu?a.hasAttribute('data-nav'):!q||(a.textContent+' '+(a.dataset.words||'')).toLowerCase().indexOf(q)>-1;
      a.hidden=!hit;if(hit)n++;
    });
    $('.dialog-empty',dialog).hidden=n>0;
  }
  if(dialog){
    $('[data-open=search]').addEventListener('click',function(){show('search')});
    $('[data-open=menu]').addEventListener('click',function(){show('menu')});
    $('[data-close]',dialog).addEventListener('click',function(){dialog.close()});
    $('input',dialog).addEventListener('input',filter);
    dialog.addEventListener('click',function(e){if(e.target===dialog)dialog.close()});
  }
  document.addEventListener('click',function(e){
    $$('.language-menu[open]').forEach(function(d){if(!d.contains(e.target))d.open=false});
  });
  var duo=$('.duo');
  if(duo){
    var range=$('.duo-fold input'),picks=$$('.duo-walls button'),file=$('.duo-tools input[type=file]'),own;
    var still=matchMedia('(prefers-reduced-motion: reduce)').matches;
    var set=function(v){duo.style.setProperty('--open',v/100);range.value=v};
    range.addEventListener('input',function(){cancelAnimationFrame(raf);set(+range.value)});
    var raf,glide=function(to){
      cancelAnimationFrame(raf);
      if(still)return set(to);
      var from=+range.value,t0=performance.now();
      raf=requestAnimationFrame(function step(t){
        var p=Math.min(1,(t-t0)/900),e=1-Math.pow(1-p,3);
        set(from+(to-from)*e);if(p<1)raf=requestAnimationFrame(step);
      });
    };
    var wall=function(inner,outer,btn){
      duo.style.setProperty('--wall','url("'+inner+'")');
      duo.style.setProperty('--wall-out','url("'+(outer||inner)+'")');
      picks.forEach(function(b){b.setAttribute('aria-pressed',String(b===btn))});
    };
    picks.forEach(function(b){b.addEventListener('click',function(){wall(b.dataset.inner,b.dataset.outer,b)})});
    $$('.wall-item button').forEach(function(b){b.addEventListener('click',function(){
      wall(b.dataset.inner,b.dataset.outer,picks.filter(function(p){return p.dataset.inner===b.dataset.inner})[0]);
      duo.scrollIntoView({block:'center',behavior:still?'auto':'smooth'});
    })});
    file.addEventListener('change',function(){
      var f=file.files[0];if(!f||f.type.indexOf('image/')!==0)return;
      if(own)URL.revokeObjectURL(own);
      own=URL.createObjectURL(f);wall(own,own,null);
    });
    duo.addEventListener('click',function(){glide(+range.value>50?0:100)});
  }
  $$('.event-play').forEach(function(b){b.addEventListener('click',function(){
    var f=document.createElement('iframe');
    f.src='https://www.youtube-nocookie.com/embed/39BalPDuTo0?autoplay=1&rel=0&hl='+document.documentElement.lang;
    f.title=b.getAttribute('aria-label');f.allow='autoplay; encrypted-media; fullscreen; picture-in-picture';f.allowFullscreen=true;
    b.replaceWith(f);
  })});
})();
