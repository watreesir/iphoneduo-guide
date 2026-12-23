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
  // stock page: the filter only hides rows, so the full tables stay in the page
  var bar=$('.stock-filter');
  if(bar){
    var pick={region:'all',capacity:'all'},log=$$('.restock-timeline li'),note=document.createElement('p');
    note.className='stock-filter-note';note.setAttribute('aria-live','polite');note.hidden=true;
    $('.restock-timeline').before(note);
    var fits=function(el){return ['region','capacity'].every(function(k){return pick[k]==='all'||el.dataset[k]===undefined||(' '+el.dataset[k]+' ').indexOf(' '+pick[k]+' ')>-1})};
    var paint=function(){
      $$('#main [data-region],#main [data-capacity]').forEach(function(el){el.classList.toggle('stock-off',!fits(el))});
      $$('button',bar).forEach(function(b){b.setAttribute('aria-pressed',String(pick[b.dataset.kind]===b.dataset.value))});
      var n=log.filter(fits).length,on=[pick.region==='all'?'':pick.region.toUpperCase(),pick.capacity==='all'?'':pick.capacity].filter(Boolean);
      note.hidden=!on.length;
      note.textContent=(n?'Showing '+n+' of '+log.length+' entries':'No restock log entries match this filter yet')+' ('+on.join(', ')+'). ';
      var all=document.createElement('button');all.type='button';all.textContent='Show all';
      all.addEventListener('click',function(){pick={region:'all',capacity:'all'};paint()});note.append(all);
    };
    $$('.stock-filter-group',bar).forEach(function(g,i){$$('button',g).forEach(function(b){
      b.dataset.kind=i?'capacity':'region';b.dataset.value=i?(b.textContent==='All'?'all':b.textContent):b.textContent.toLowerCase();
      b.addEventListener('click',function(){pick[b.dataset.kind]=b.dataset.value;paint()});
    })});
  }
  // size comparison: same numbers as the printed first state, recalculated for the chosen shape
  var cmp=$('.screen-comparison');
  if(cmp){
    var sel=$$('select',cmp),figs=$$('figure',cmp),rows=$$('tbody tr',cmp),lang=document.documentElement.lang,cap=$('caption',cmp),
      first={ratio:'16:9',cap:cap.textContent,aria:figs.map(function(f){return $('svg',f).getAttribute('aria-label')}),fill:rows.map(function(r){return $$('td',r)[2].textContent.replace('%','')}),suffix:figs.map(function(f){return $('figcaption span',f).textContent.replace(/^[\d.,\s]+/,'')})},
      screens=[[7.58,2670,1878],[5.36,2034,1398],[6.86,2868,1320],[8.3,2266,1488]],ratios={'16:9':16/9,'4:3':4/3,'2.39:1':2.39,'9:16':9/16},
      num=function(v,d){return v.toLocaleString(lang,{minimumFractionDigits:d,maximumFractionDigits:d})};
    var draw=function(){
      var name=sel[0].value,ratio=ratios[name],tall=sel[1].value==='portrait';
      screens.forEach(function(s,i){
        var k=s[0]/Math.hypot(s[1],s[2]),w=(tall?s[2]:s[1])*k,h=(tall?s[1]:s[2])*k,vw=Math.min(w,h*ratio),vh=vw/ratio,fill=num(vw*vh/(w*h)*100,1);
        $$('rect',figs[i]).forEach(function(r,j){var a=j?vw:w,b=j?vh:h;r.setAttribute('x',(8.5-a)/2);r.setAttribute('y',(8.5-b)/2);r.setAttribute('width',a);r.setAttribute('height',b)});
        $('svg',figs[i]).setAttribute('viewBox',tall?'0 0 8.5 8.5':'0 1.75 8.5 5');$('svg',figs[i]).setAttribute('aria-label',first.aria[i].replace(first.ratio,name).replace(first.fill[i],fill));
        $('figcaption span',figs[i]).textContent=num(vw*vh,2)+' '+first.suffix[i];
        var td=$$('td',rows[i]);td[0].textContent=num(vw*vh,2)+' in²';td[1].textContent=num(Math.hypot(vw,vh),2)+' in';td[2].textContent=fill+'%';
      });
      cap.textContent=first.cap.replace(first.ratio,name).replace(cmp.dataset.wide||'\u0000',tall?cmp.dataset.tall:cmp.dataset.wide);
    };
    sel.forEach(function(x){x.addEventListener('change',draw)});
  }
})();
