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
  function popup(p){var ph=(p.photo&&window.PH&&PH[p.id])?'<img class="ph" src="'+PH[p.id]+'" alt="'+p.name+'">':'';return '<div class="pop">'+ph+'<div class="e">'+ICON[p.type].replace('#fff','#c8566b').replace(/18/g,'30')+'</div><h3>'+p.name+'</h3><div class="w">'+p.when+'</div><p>'+p.note+'</p></div>';}
  P.forEach(function(p){
    var icon=L.divIcon({className:'',html:'<div class="pin '+p.type+'"><i>'+ICON[p.type]+'</i></div>',iconSize:[38,38],iconAnchor:[19,38],popupAnchor:[0,-34]});
    byId[p.id]=L.marker([p.lat,p.lng],{icon:icon,title:p.name}).addTo(map).bindPopup(popup(p),{maxWidth:280,minWidth:240,autoPanPadding:[30,30]});
    bounds.push([p.lat,p.lng]);
  });
  function ll(id){var p=P.filter(function(x){return x.id===id})[0];return [p.lat,p.lng];}
  L.polyline(['fll','aruba','cartagena','colon','limon','cayman','fll'].map(ll),{color:'#3f7f95',weight:3,dashArray:'2 9',lineCap:'round',opacity:.9}).addTo(map);
  L.polyline([[39.9526,-75.1652],[39.7391,-75.5398],[39.2904,-76.6122],[37.5407,-77.436],[37.2279,-77.4019],[35.0527,-78.8784],[34.1954,-79.7626],[32.0809,-81.0912],[30.3322,-81.6557],[29.2108,-81.0228]],{color:'#c8566b',weight:3,dashArray:'2 9',lineCap:'round',opacity:.8}).addTo(map);
  map.fitBounds(bounds,{padding:[40,40]});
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
