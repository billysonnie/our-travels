(function(){
  var P = window.PLACES;
  var map = L.map('map',{worldCopyJump:true,scrollWheelZoom:false}).setView([22,-78],4);
  L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png',{attribution:'&copy; OpenStreetMap contributors',maxZoom:18}).addTo(map);
L.geoJSON(window.VISITED,{style:{color:'#fff8f1',weight:1.2,fillColor:'#e0a43c',fillOpacity:.55},interactive:false}).addTo(map);
var ICON={
 home:'<svg viewBox="0 0 24 24" width="18" height="18" fill="#fff"><path d="M12 3 2 12h3v8h5v-5h4v5h5v-8h3z"/></svg>',
 special:'<svg viewBox="0 0 24 24" width="18" height="18" fill="#fff"><path d="M12 21s-8-5.3-8-11a4.5 4.5 0 0 1 8-2.8A4.5 4.5 0 0 1 20 10c0 5.700-8 11-8 11z"/></svg>',
 trip:'<svg viewBox="0 0 24 24" width="18" height="18" fill="#fff"><path d="M12 2l2.900 6.300 6.900.7-5.200 4.600 1.500 6.800L12 17l-6.100 3.400 1.500-6.800L2.200 9l6.900-.7z"/></svg>',
 cruise:'<svg viewBox="0 0 24 24" width="18" height="18" fill="#fff"><path d="M3 15l2 5h14l2-5-9-3zM11 3h2v7h-2zM13 4l6 5h-6z"/></svg>'};
  var byId={},bounds=[];
  function popup(p){
    var imgs=[];if(window.PH&&PH[p.id])imgs.push(PH[p.id]);if(window.PH2&&PH2[p.id])imgs=imgs.concat(PH2[p.id]);
    var ph='';
    if(imgs.length){
      ph='<div class="gal"><div class="strip">'+imgs.map(function(u){return '<img class="ph" src="'+u+'" alt="'+p.name+'">'}).join('')+'</div>';
      if(imgs.length>1)ph+='<button class="gb gl" type="button" aria-label="Previous photo">&#8249;</button><button class="gb gr" type="button" aria-label="Next photo">&#8250;</button><div class="cnt">1 / '+imgs.length+'</div>';
      ph+='</div>';
    }
    var sign=p.id==='cairnwood'?'<div class="sig">with all our love, Bill &amp; Dunia &#9829;</div>':'';
    return '<div class="pop">'+ph+'<h3>'+p.name+'</h3><div class="w">'+p.when+'</div><p>'+p.note+'</p>'+sign+'</div>';}
  map.on('popupopen',function(e){
    setTimeout(function(){var pp=e.popup,el0=pp.getElement();if(!el0)return;var pos=map.latLngToContainerPoint(pp.getLatLng()),h=el0.offsetHeight+55;if(pos.y-h<8)map.panBy([0,pos.y-h-8],{animate:false});},350);
    var el=e.popup.getElement();var strip=el.querySelector('.strip');if(!strip)return;
    var n=strip.children.length,cnt=el.querySelector('.cnt');
    function go(d){var w=strip.clientWidth;strip.scrollBy({left:d*w,behavior:'smooth'});}
    var l=el.querySelector('.gl'),r=el.querySelector('.gr');
    if(l)l.onclick=function(ev){ev.stopPropagation();go(-1)};if(r)r.onclick=function(ev){ev.stopPropagation();go(1)};
    strip.addEventListener('scroll',function(){var i=Math.round(strip.scrollLeft/strip.clientWidth)+1;if(cnt)cnt.textContent=i+' / '+n;});
  });
  P.forEach(function(p){
    var icon=L.divIcon({className:'',html:'<div class="pin '+p.type+'"><i>'+ICON[p.type]+'</i></div>',iconSize:[38,38],iconAnchor:[19,38],popupAnchor:[0,-34]});
    byId[p.id]=L.marker([p.lat,p.lng],{icon:icon,title:p.name}).addTo(map).bindPopup(popup(p),{maxWidth:280,minWidth:250,autoPanPadding:[30,30]});
    bounds.push([p.lat,p.lng]);
  });
  function ll(id){var p=P.filter(function(x){return x.id===id})[0];return [p.lat,p.lng];}
  var ROUTE=[ll('fll'),[23.5,-76.3],[20.9,-73.6],[20.0,-73.75],[18.0,-74.9],[14.5,-72.0],ll('aruba'),ll('cartagena'),ll('colon'),ll('limon'),ll('cayman'),[21.9,-85.3],[23.8,-83.5],[24.0,-81.0],ll('fll')];
  var base=L.polyline(ROUTE,{color:'#3f7f95',weight:2,dashArray:'2 9',lineCap:'round',opacity:.35}).addTo(map);
  var trail=L.polyline([],{color:'#3f7f95',weight:4,lineCap:'round',opacity:.95}).addTo(map);
  var ship=L.marker(ROUTE[0],{interactive:false,zIndexOffset:900,icon:L.divIcon({className:'',html:'<div class="ship">'+ICON.cruise.replace(/18/g,'20')+'</div>',iconSize:[30,30],iconAnchor:[15,15]})}).addTo(map);

  L.polyline([[39.9526,-75.1652],[39.7391,-75.5398],[39.2904,-76.6122],[37.5407,-77.436],[37.2279,-77.4019],[35.0527,-78.8784],[34.1954,-79.7626],[32.0809,-81.0912],[30.3322,-81.6557],[29.2108,-81.0228]],{color:'#c8566b',weight:3,dashArray:'2 9',lineCap:'round',opacity:.8}).addTo(map);
    map.fitBounds(bounds,{padding:[40,40]});

  var seg=[],tot=0;for(var i=1;i<ROUTE.length;i++){var d=map.distance(ROUTE[i-1],ROUTE[i]);seg.push(d);tot+=d;}
  var reduce=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
  function at(f){var t=f*tot,i=0;while(i<seg.length-1&&t>seg[i]){t-=seg[i];i++;}var u=Math.min(1,t/seg[i]),a=ROUTE[i],b=ROUTE[i+1];return {i:i,p:[a[0]+(b[0]-a[0])*u,a[1]+(b[1]-a[1])*u]};}
  var raf=null,DUR=16000;
  function play(){
    if(reduce){trail.setLatLngs(ROUTE);ship.setLatLng(ROUTE[ROUTE.length-1]);return;}
    cancelAnimationFrame(raf);var t0=null;
    function step(ts){if(!t0)t0=ts;var f=Math.min(1,(ts-t0)/DUR),c=at(f);
      trail.setLatLngs(ROUTE.slice(0,c.i+1).concat([c.p]));ship.setLatLng(c.p);
      if(f<1)raf=requestAnimationFrame(step);else{trail.setLatLngs(ROUTE);}}
    raf=requestAnimationFrame(step);
  }
  document.getElementById('replay').onclick=play;
  play();
  document.getElementById('n-places').textContent=P.length;
  document.getElementById('n-countries').textContent=6;
  var ul=document.getElementById('list');
  P.forEach(function(p){
    var li=document.createElement('li');if(p.type==='cruise')li.className='cr';
    li.innerHTML='<div class="e">'+ICON[p.type].replace('#fff',p.type==='cruise'?'#3f7f95':'#c8566b')+'</div><div><b>'+p.name+'</b><span>'+p.when+'</span></div>';
    li.onclick=function(){map.flyTo([p.lat,p.lng],7,{duration:.9});setTimeout(function(){byId[p.id].openPopup()},950);document.getElementById('map').scrollIntoView({behavior:'smooth',block:'center'});};
    ul.appendChild(li);
  });
  if(location.hash.length>1&&byId[location.hash.slice(1)]){var q=P.filter(function(x){return x.id===location.hash.slice(1)})[0];map.setView([q.lat,q.lng],6);byId[q.id].openPopup();}
})();
