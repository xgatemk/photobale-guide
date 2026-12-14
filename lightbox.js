/* In-page picture viewer for the Photobale guides.
   PBLightbox.init(items): items = [{src,title,sub,legend:[{n,html}],group,el}].
   Click an opener to open. Close with the Close button, Esc, a click outside or the browser Back button.
   Previous / Next (also the arrow keys) move between the pictures of the same group. */
(function(){
  var HASH='#view=';
  var items=[],cur=-1,box=null,pushed=false,lastFocus=null,scrollY0=0;
  function el(t,c,h){var e=document.createElement(t);if(c)e.className=c;if(h!=null)e.innerHTML=h;return e}
  function build(){
    box=el('div','lb');box.hidden=true;box.setAttribute('role','dialog');box.setAttribute('aria-modal','true');box.setAttribute('aria-labelledby','lb-title');
    box.innerHTML='<div class="lb-bar"><div class="lb-head"><div class="lb-title" id="lb-title"></div><div class="lb-sub"></div></div>'+
      '<span class="lb-count" aria-live="polite"></span>'+
      '<button type="button" class="lb-btn lb-prev">‹ Previous</button><button type="button" class="lb-btn lb-next">Next ›</button>'+
      '<button type="button" class="lb-close" aria-label="Close picture">× Close</button></div>'+
      '<div class="lb-body"><figure class="lb-fig"><img alt="" src="data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw=="></figure><aside class="lb-legend" aria-label="What the numbers mean"><h3>What the numbers mean</h3><ol></ol></aside></div>';
    document.body.appendChild(box);
    box.querySelector('.lb-close').addEventListener('click',close);
    box.querySelector('.lb-prev').addEventListener('click',function(){step(-1)});
    box.querySelector('.lb-next').addEventListener('click',function(){step(1)});
    box.addEventListener('click',function(e){var t=e.target;if(t===box||t.classList.contains('lb-body')||t.classList.contains('lb-fig'))close()});
    document.addEventListener('keydown',function(e){
      if(box.hidden)return;
      if(e.key==='Escape'){e.preventDefault();close()}
      else if(e.key==='ArrowLeft'){e.preventDefault();step(-1)}
      else if(e.key==='ArrowRight'){e.preventDefault();step(1)}
      else if(e.key==='Tab'){var f=[].slice.call(box.querySelectorAll('button:not([disabled])'));if(!f.length)return;var i=f.indexOf(document.activeElement);
        if(e.shiftKey&&i<=0){e.preventDefault();f[f.length-1].focus()}else if(!e.shiftKey&&i===f.length-1){e.preventDefault();f[0].focus()}else if(i<0){e.preventDefault();f[0].focus()}}
    });
  }
  function group(i){var g=items[i].group,out=[];items.forEach(function(it,k){if(it.group===g)out.push(k)});return out}
  function render(){
    var it=items[cur],g=group(cur),pos=g.indexOf(cur);
    box.querySelector('.lb-title').textContent=it.title||'';
    box.querySelector('.lb-sub').textContent=it.sub||'';
    box.querySelector('.lb-count').textContent=(pos+1)+' of '+g.length;
    var img=box.querySelector('.lb-fig img');img.src=it.src;img.alt=it.sub||it.title||'';
    var prev=box.querySelector('.lb-prev'),next=box.querySelector('.lb-next');
    prev.disabled=pos<=0;next.disabled=pos>=g.length-1;
    var lg=box.querySelector('.lb-legend'),ol=lg.querySelector('ol');ol.innerHTML='';
    if(it.legend&&it.legend.length){
      it.legend.forEach(function(x){var li=el('li','', '<span class="n">'+x.n+'</span><div>'+x.html+'</div>');ol.appendChild(li)});
      lg.hidden=false;
    }else lg.hidden=true;
    var body=box.querySelector('.lb-body');body.scrollTop=0;lg.scrollTop=0;
  }
  function hashFor(i){return HASH+encodeURI(items[i].src)}
  function indexFromHash(){
    var h=location.hash;if(h.indexOf(HASH)!==0)return -1;
    var s=decodeURI(h.slice(HASH.length));
    for(var i=0;i<items.length;i++)if(items[i].src===s)return i;return -1;
  }
  function show(i){
    var first=box.hidden;
    cur=i;render();
    if(first){
      lastFocus=document.activeElement;scrollY0=window.scrollY;
      box.hidden=false;document.documentElement.classList.add('lb-lock');
      box.querySelector('.lb-close').focus();
    }
  }
  function open(i){
    if(box.hidden){
      if(indexFromHash()!==i){history.pushState(null,'',hashFor(i));pushed=true}else pushed=false;
      show(i);
    }else{history.replaceState(null,'',hashFor(i));show(i)}
  }
  function hide(){
    if(box.hidden)return;
    box.hidden=true;document.documentElement.classList.remove('lb-lock');
    window.scrollTo(0,scrollY0);
    if(lastFocus&&lastFocus.focus)try{lastFocus.focus({preventScroll:true})}catch(e){}
  }
  function close(){
    if(box.hidden)return;
    if(pushed){pushed=false;history.back()}          /* popstate then hides it */
    else{history.replaceState(null,'',location.pathname+location.search);hide()}
  }
  function step(d){
    var g=group(cur),pos=g.indexOf(cur)+d;if(pos<0||pos>=g.length)return;
    open(g[pos]);
  }
  function sync(){
    var i=indexFromHash();
    if(i<0)hide();else show(i);
  }
  window.PBLightbox={
    init:function(list){
      items=list;build();
      items.forEach(function(it,i){
        var e=it.el;if(!e)return;
        e.classList.add('lb-open');
        e.addEventListener('click',function(ev){ev.preventDefault();open(i)});
        if(e.tagName==='IMG'){e.tabIndex=0;e.setAttribute('role','button');e.setAttribute('aria-label','Open larger with the numbered list: '+(it.sub||it.title||''));
          e.addEventListener('keydown',function(ev){if(ev.key==='Enter'||ev.key===' '){ev.preventDefault();open(i)}})}
      });
      window.addEventListener('popstate',sync);
      window.addEventListener('hashchange',sync);
      var j=indexFromHash();if(j>=0){pushed=false;show(j)}
    }
  };
})();
