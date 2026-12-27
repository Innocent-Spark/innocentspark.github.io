/* global L */
(() => {
  const $ = id => document.getElementById(id);
  const esc = text => String(text).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;');
  const number = n => Math.round(n).toLocaleString('en-CA');
  const homes = JSON.parse($('shortlist').textContent);
  const colours = ['#e7ebd8','#bfdcc0','#81c4a8','#40a893','#147774','#06454b'];
  const transit = ['#135c60','#359882','#8dc997','#f7dd8d','#eb9d63','#bc6260','#806382'];
  const timeRange = [20,30,40,50,60,75];
  const clock = 'Tap a street to estimate the morning trip by TTC and on foot. Dark green is quickest. Blank areas have no estimate.';
  const modes = {
    kids: { title:'Children under five', values:'kid_density', units:'Children aged 0–4 per km²', cuts:[125,200,300,400,500], palette:colours,
      text:'Darker areas have more children under five per square kilometre. The 2021 Census figures cover whole neighbourhoods, including parks.' },
    share: { title:'Children under five', values:'share5', units:'Residents aged 0–4 (%)', cuts:[3,4,4.5,5,6], palette:colours,
      text:'See how common young children are among residents, even in less densely built areas. Based on the 2021 Census.' },
    care: { title:'Childcare', values:'density', units:'Daycare addresses per km²', cuts:[1,2,3,4,6], palette:['#f5eede','#ebd4c6','#ddaba9','#ce8297','#aa5880','#7e3762'],
      text:'Shading counts licensed sites serving children below school age. Magenta dots mark infant care. Switch on other daycare sites below. Openings are unknown.' },
    infants: { title:'Childcare', values:'infant', units:'Licensed infant spaces per km²', cuts:[2,5,10,20,30], palette:['#f5eede','#ebd4c6','#ddaba9','#ce8297','#aa5880','#7e3762'],
      text:'Infant care is for children under 18 months. Shading counts licensed spaces per km². Magenta dots mark sites offering infant care.' },
    square: { title:'Time to Nathan Phillips Square', units:'Minutes to Nathan Phillips Square', cuts:timeRange, palette:transit, text:clock },
    office: { title:'Time to 49 Spadina', units:'Minutes to 49 Spadina Ave', cuts:timeRange, palette:transit, text:clock },
    walk: { title:'Walk to a station', units:'Minutes on foot to TTC rail', palette:['#215696','#6099d6','#b0cdee'], labels:['Up to 5','5–10','10–15'],
      text:'Shaded streets are within a 15-minute walk of a station on lines 1, 2, 4, 5 or 6. Turn on homes to check the shortlist.' },
    homes: { title:'Homes on the list', text:'Select a pin to compare trip times and neighbourhoods. Homes 1 and 2 share an approximate location. The full list includes homes we ruled out.' }
  };
  const views = {kids:['kids','share'],care:['care','infants'],square:['square','office'],walk:['walk'],homes:['homes']};
  const titles = {kids:'Per km²',share:'% of residents',care:'Daycare sites',infants:'Infant spaces',square:'Nathan Phillips Sq.',office:'49 Spadina'};
  const bounds = {
    city:[[43.58,-79.64],[43.855,-79.114]],
    search:[[43.639,-79.499],[43.700,-79.309]],
    west:[[43.638,-79.498],[43.672,-79.437]],
    east:[[43.661,-79.370],[43.695,-79.305]]
  };
  const railColours = {1:'#d19805',2:'#058048',4:'#932686',5:'#df6c24',6:'#6f7378'};
  const latLng = p => [p.lat,p.lon];
  const pin = (pt, html, title) => L.marker(pt,{icon:L.divIcon({className:'',iconSize:[0,0],html}), title,alt:title,keyboard:!!title,interactive:!!title});
  const read = async file => {
    const response = await fetch('/assets/toronto/'+file+'.json');
    if (!response.ok) throw new Error('Missing layer '+file);
    return response.json();
  };

  async function start() {
    const [areas,care,times,tracks,rail] = await Promise.all(['maps/areas','maps/care','maps/times','maps/tracks','subway-walk'].map(read));
    const map=L.map('map',{zoomControl:false,zoomSnap:.25,minZoom:9,maxZoom:17,maxBounds:[[43.46,-79.82],[43.95,-78.95]],attributionControl:true});
    map.attributionControl.setPrefix(false);
    L.control.zoom({position:'topright'}).addTo(map);
    L.imageOverlay('/assets/toronto/maps/base.webp',[[43.53,-79.71],[43.89,-79.04]],{pane:'tilePane',attribution:'© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> · City of Toronto'}).addTo(map);
    if (location.protocol.startsWith('http')) L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png',{minZoom:15,maxZoom:17}).addTo(map);
    const pane = (name,z) => {const layer=map.createPane(name); layer.style.zIndex=z; layer.style.pointerEvents='none';};
    pane('colour',310); pane('rail',410); pane('names',435);
    const labels=L.layerGroup().addTo(map), houses=L.layerGroup().addTo(map), highlights=L.layerGroup().addTo(map);
    const background=L.layerGroup().addTo(map), trains=L.layerGroup().addTo(map);
    const areaById = new Map(areas.features.map(f=>[f.properties.id,f]));
    const gridBounds=L.latLngBounds(times.bounds), size=times.cols*times.rows;
    const grids={}, raster={};
    const travel = key => ['square','office'].includes(key);
    const shade = (v,m) => m.palette[m.cuts.filter(t=>v>=t).length];
    for(const key of ['square','office']){
      const grid=grids[key]=Uint8Array.from(atob(times[key].grid),s=>s.charCodeAt(0));
      if(grid.length!==size) throw new Error('Invalid transit grid');
      const canvas=document.createElement('canvas');
      canvas.width=times.cols; canvas.height=times.rows;
      const ctx=canvas.getContext('2d');
      grid.forEach((v,i)=>{if(v){ctx.fillStyle=shade(v,modes[key]);ctx.fillRect(i%times.cols,Math.floor(i/times.cols),1,1);}});
      raster[key]=L.imageOverlay(canvas.toDataURL(),gridBounds,{opacity:.67,pane:'colour',className:'trip-grid'});
    }
    const nw=map.project(gridBounds.getNorthWest(),12), span=map.project(gridBounds.getSouthEast(),12).subtract(nw);
    function duration(key,pt,home){
      const here=home && times[key].addresses[home.n];
      if(here && here[0]===pt[0] && here[1]===pt[1])return here[2];
      if(!gridBounds.contains(pt))return 0;
      const p=map.project(pt,12).subtract(nw);
      const x=Math.floor(p.x*times.cols/span.x),y=Math.floor(p.y*times.rows/span.y);
      return x<0 || y<0 || x>=times.cols || y>=times.rows ? 0 : grids[key][y*times.cols+x];
    }
    // Both the click readout and address comparisons use the same neighbourhood polygons.
    function inside([y,x],ring){
      let yes=false;
      for(let i=0,j=ring.length-1;i<ring.length;j=i++){
        const [a,b]=ring[i],[c,d]=ring[j];
        if((b>y)!==(d>y) && x<(c-a)*(y-b)/(d-b)+a)yes=!yes;
      }
      return yes;
    }
    function locate(pt){
      return areas.features.find(f=>{
        const {type,coordinates}=f.geometry;
        return (type==='Polygon'?[coordinates]:coordinates).some(poly=>inside(pt,poly[0])&&!poly.slice(1).some(ring=>inside(pt,ring)));
      });
    }
    const field = (a,m) => m.values==='infant'?a.infant/a.area:a[m.values];
    const row=(name,value)=>'<div class="row"><span>'+name+'</span><b>'+value+'</b></div>';
    const minutes=n=>n?'~'+n+' min':'No estimate';
    const value=(num,unit)=>'<span class="big">'+num+' <small>'+unit+'</small></span>';
    let mode=Object.hasOwn(modes,location.hash.slice(1))?location.hash.slice(1):'kids', focus='search';
    let careSaved;
    let selected={feature:areaById.get('088'),pt:areaById.get('088').properties.at,kind:'area'};
    const getGroup = key => Object.keys(views).find(g=>views[g].includes(key));
    const select=$('find');
    const group=(title,options)=>{
      const opt=document.createElement('optgroup');opt.label=title;
      options.forEach(([key,name])=>opt.append(new Option(name,key)));select.append(opt);
    };
    group('Shortlist',homes.map(h=>['h'+h.n,h.n+' · '+h.name]));
    group('Neighbourhoods',areas.features.map(f=>f.properties).sort((a,b)=>a.name.localeCompare(b.name)).map(p=>[p.id,p.name]));
    const picked=new Option('Selected point','point');
    picked.disabled=true;select.add(picked);
    const areaPolys=L.geoJSON(areas,{style:()=>({weight:1,color:'#f9faf3',opacity:.9,fillOpacity:.68})});
    const edge=L.layerGroup().addTo(map);
    function details(){
      const {pt,home,feature,kind}=selected,a=feature?.properties;
      const time=key=>kind==='area'?times[key].areas[a.id]:duration(key,pt,home);
      const m=modes[mode],sq=time('square'),office=time('office');
      picked.textContent=kind==='point'&&a?a.name+' · map point':'Selected point';
      select.value=home?'h'+home.n:kind==='point'?'point':a.id;
      let html=kind!=='area'&&a?'<p>'+esc(a.name)+(home?.approx?' · Approximate location':'')+'</p>':'';
      const trips=row('Nathan Phillips Square',minutes(sq))+row('49 Spadina Ave',minutes(office));
      if(travel(mode)){
        const n=mode==='square'?sq:office;
        html+=n?value('~'+n,'min to '+(mode==='square'?'the square':'the office')):'<p>No travel estimate at this point.</p>';
        html+=row(mode==='square'?'49 Spadina Ave':'Nathan Phillips Square',minutes(mode==='square'?office:sq));
      }else if(mode==='homes'&&home){
        html+='<p><a href="'+esc(home.url)+'" target="_blank" rel="noopener">View listing ↗</a> · '+esc(home.price)+'</p>'+trips;
      }else if(mode==='walk'){
        const band=[5,10,15].find(b=>Object.values(rail.area).some(line=>line[b].some(poly=>inside([pt[1],pt[0]],poly[0])&&!poly.slice(1).some(r=>inside([pt[1],pt[0]],r)))));
        if(kind==='area')html+='<p>Select a street or home to check its station walk.</p>';
        else html+=band?value('≤ '+band,'min to a TTC rail station'):'<p>Outside the mapped 15-minute walks.</p>';
        html+=trips;
      }else if(a){
        if(mode==='kids'||mode==='share'){
          html+=mode==='kids'?value(number(a.kid_density),'children under five / km²'):value(a.share5.toFixed(1)+'%','of residents under five');
          html+=row('Under fives · '+a.area.toFixed(2)+' km²',number(a.under5)+' · '+a.share5.toFixed(1)+'%');
          html+=row('Toronto average',mode==='kids'?number(areas.toronto.kid_density)+' / km²':areas.toronto.share5.toFixed(1)+'%');
        }else if(m.values){
          html+=value(field(a,m).toFixed(1),mode==='care'?'daycare sites / km²':'infant spaces / km²');
          html+=row('Licensed infant spaces',a.infant)+row('Children under five',number(a.under5));
        }
        html+=row('Daycare sites · with infant care',a.sites+' · '+a.infant_sites)+trips;
      }else html+='<p>Choose a point within Toronto’s neighbourhoods.</p>';
      if(a&&travel(mode))html+=row('Children under five / km²',number(a.kid_density));
      html+='<p>'+(kind==='area'?'Median across mapped points in the neighbourhood.':'Times use '+(home?'the home pin.':'the selected map cell.'))+' Arrive 8:30–9:30 a.m. on Dec 22, 2026.</p>';
      $('detail').innerHTML=html;
      edge.clearLayers();
      if(feature&&(m.values||kind==='area'))L.geoJSON(feature,{interactive:false,style:{weight:2.4,color:'#143d38',fill:false}}).addTo(edge);
      if(kind==='point')pin(pt,'<span class="probe"></span>').addTo(edge);
    }
    function choose(place,zoom=false){
      selected=place;
      if(zoom){
        if(place.home)map.setView(place.pt,14,{animate:false});
        else map.fitBounds(L.geoJSON(place.feature).getBounds(),{padding:[50,60],maxZoom:14,animate:false});
        showBounds(null);
      }
      details(); drawHouses();drawNames();
    }
    function pickHouse(h,zoom){
      const pt=latLng(h);
      choose({kind:'home',feature:locate(pt),pt,home:h},zoom);
    }
    select.onchange=()=>{
      map.closePopup();
      if(select.value.startsWith('h')){
        $('pins').checked=true;pickHouse(homes.find(h=>'h'+h.n===select.value),true);
      }else{
        const feature=areaById.get(select.value);
        choose({kind:'area',feature,pt:feature.properties.at},true);
      }
    };
    function inspect(ev,feature){
      const pt=[ev.latlng.lat,ev.latlng.lng];
      const f=feature||locate(pt);
      choose({kind:'point',pt,feature:f});
      if(!f&&!duration('square',pt))return;
      const text=(f?'<strong>'+esc(f.properties.name)+'</strong><br>':'')+minutes(duration('square',pt))+' to Nathan Phillips Square<br>'+minutes(duration('office',pt))+' to 49 Spadina';
      L.popup({autoPan:false,offset:[0,-8]}).setLatLng(pt).setContent(text).openOn(map);
    }
    map.on('click',ev=>inspect(ev));
    areaPolys.eachLayer(layer=>{
      layer.options.bubblingMouseEvents=false;
      layer.on('click',ev=>inspect(ev,layer.feature));
      layer.bindTooltip(()=>{
        const a=layer.feature.properties,m=modes[mode],v=field(a,m);
        const unit={kids:' children/km²',share:'% under five',care:' daycare sites/km²',infants:' infant spaces/km²'}[mode];
        return esc(a.name)+' · '+(mode==='kids'?number(v):v.toFixed(1))+unit;
      },{sticky:true});
    });
    const byPosition=new Map();
    for(const h of homes){
      const k=latLng(h).join(',');
      if(!byPosition.has(k))byPosition.set(k,[]);
      byPosition.get(k).push(h);
    }
    // Separate close pins on screen. Their connectors, estimates and popups stay at the real point.
    function separatePins(groups){
      const base=groups.map(g=>map.latLngToLayerPoint(latLng(g[0])));
      const pins=base.map(p=>p.clone());
      for(let k=0;k<16;k++){
        for(let i=0;i<pins.length;i++)for(let j=0;j<i;j++){
          const delta=pins[i].subtract(pins[j]);
          const distance=Math.hypot(delta.x,delta.y);
          const gap=groups[i].length>1||groups[j].length>1?40:35;
          if(distance>=gap)continue;
          const push=distance?delta.multiplyBy((gap-distance)/distance/2):L.point(0,gap/2);
          pins[i]=pins[i].add(push);pins[j]=pins[j].subtract(push);
        }
      }
      return pins.map((p,i)=>{
        const anchor=map.layerPointToLatLng(p);
        if(p.distanceTo(base[i])>2)L.polyline([latLng(groups[i][0]),anchor],{color:'#243930',weight:1.6,interactive:false,pane:'rail'}).addTo(houses);
        return anchor;
      });
    }
    function drawHouses(){
      houses.clearLayers();
      $('pin-note').hidden=!$('pins').checked;
      if(!$('pins').checked)return;
      const groups=Array.from(byPosition.values()),anchors=separatePins(groups);
      groups.forEach((group,i)=>{
        const h=group[0],pt=latLng(h);
        const tag=group.map(x=>x.n).join('·');
        const tooltip=group.map(x=>x.n+' · '+esc(x.name)).join('<br>');
        const css='house '+h.kind+(h.approx?' approx':'')+(group.includes(selected.home)?' chosen':'');
        const marker=pin(anchors[i],'<span class="'+css+'">'+tag+'</span>',group.map(x=>x.name).join(' / ')).addTo(houses);
        marker.bindTooltip(tooltip,{direction:'top',offset:[0,-12]});
        marker.on('click',()=>{
          pickHouse(h,false);
          const html=group.map(x=>'<a target="_blank" rel="noopener" href="'+esc(x.url)+'"><strong>'+x.n+' · '+esc(x.name)+'</strong> ↗</a>').join('<br>');
          L.popup({offset:[0,-12]}).setLatLng(pt).setContent(html+(h.approx?'<br>Approximate location':'')+'<br>'+minutes(duration('square',pt,h))+' to Nathan Phillips Square<br>'+minutes(duration('office',pt,h))+' to 49 Spadina').openOn(map);
        });
      });
    }
    const providers={infant:L.layerGroup(),other:L.layerGroup(),early:L.layerGroup()};
    pane('providers',445);
    const sitesRenderer=L.svg({pane:'providers',padding:.15});
    const careAt=new Set(care.filter(p=>p.infant!=null).map(p=>latLng(p).join(',')));
    for(const p of care){
      const key=p.infant==null?'early':p.infant?'infant':'other';
      const colour={infant:'#a32e5d',other:'#2460ac',early:'#a55504'}[key];
      const title=p.names.map(esc).join('<br>');
      const info=key==='early'?'EarlyON · Caregiver stays':p.infant+' infant · '+p.toddler+' toddler · '+p.preschool+' preschool spaces';
      const dot=L.circleMarker(latLng(p),{renderer:sitesRenderer,radius:key==='early'&&careAt.has(latLng(p).join(','))?8:5.5,stroke:true,color:'white',weight:1.5,fillColor:colour,fillOpacity:.95,bubblingMouseEvents:false});
      dot.bindTooltip(title).bindPopup('<strong>'+title+'</strong><br>'+esc(p.address)+'<br>'+info).addTo(providers[key]);
    }
    function resizeCare(){
      const radius=map.getZoom()<11.5?3:map.getZoom()<13?4.5:6;
      for(const set of Object.values(providers)){
        set.eachLayer(dot=>{const p=dot.getLatLng();dot.setRadius(radius+(set===providers.early&&careAt.has([p.lat,p.lng].join(','))?3:0));});
      }
    }
    map.on('zoomend',resizeCare);
    function drawCare(){
      for(const id of ['early','other','infant']){
        if($(id).checked)providers[id].addTo(map);
        else providers[id].remove();
      }
    }
    // Draw the route shape separately from the station walking polygons.
    const walkLayer=L.layerGroup();
    const walkRenderer=L.canvas({pane:'colour',padding:.2});
    const shadePane=map.getPane('colour');
    for(const [idx,band] of [15,10,5].entries()){
      for(const line of Object.values(rail.area)){
        L.polygon(line[band],{renderer:walkRenderer,stroke:false,fillColor:modes.walk.palette[2-idx],fillOpacity:1,interactive:false}).addTo(walkLayer);
      }
    }
    const lineGroup=L.layerGroup();
    for(const [line,pts] of Object.entries(tracks)){
      const color=railColours[line];
      L.polyline(pts,{pane:'rail',color:'white',weight:5,opacity:.85,interactive:false}).addTo(lineGroup);
      L.polyline(pts,{pane:'rail',color,weight:3,interactive:false}).addTo(lineGroup);
      for(const s of rail.stops[line])L.circleMarker(latLng(s),{pane:'rail',radius:3,color:'white',weight:1,fillColor:color,fillOpacity:1,interactive:false}).addTo(lineGroup);
    }
    const priority=['088','065','089','068','090','086','172','066','095','062','165','087','079','064','085','070'];
    const ordered=areas.features.map(f=>f.properties).sort((a,b)=>(priority.indexOf(a.id)+1||500)-(priority.indexOf(b.id)+1||500)||b.area-a.area);
    const shortNames={'089':'Bloor West Village','087':'High Park · Swansea','090':'The Junction','065':'Greenwood–Coxwell','172':'Dovercourt','165':'Harbourfront','066':'Danforth','095':'The Annex','166':'St Lawrence'};
    function drawNames(){
      labels.clearLayers();
      const {x:width,y:height}=map.getSize(),zoom=map.getZoom();
      const occupied=[], pixel=p=>map.latLngToContainerPoint(p);
      const box=(pt,w,h)=>{const {x,y}=pixel(pt);return L.bounds([x-w/2,y-h/2],[x+w/2,y+h/2]);};
      if($('pins').checked)homes.forEach(p=>occupied.push(box(latLng(p),32,34)));
      if(travel(mode))occupied.push(box(times[mode].target,150,37));
      occupied.push(L.bounds([0,0],[Math.min(372,width),63]),L.bounds([0,height-113],[340,height]));
      function label(pt,name,css){
        const dim=box(pt,name.length*6.8+20,css==='stop'?20:29);
        if(dim.min.x<0||dim.max.x>width||dim.min.y<5||dim.max.y>height-12||occupied.some(b=>b.intersects(dim)))return;
        occupied.push(dim);
        const mark=pin(pt,'<span class="'+css+'">'+esc(name)+'</span>');
        mark.options.pane='names';mark.addTo(labels);
      }
      if(zoom>=14.75&&location.protocol.startsWith('http'))return;
      label([43.610,-79.325],'Lake Ontario','map-label water');
      if(zoom<10.75){
        for(const [lat,lon,name] of [[43.652,-79.39,'Downtown'],[43.724,-79.56,'Etobicoke'],[43.768,-79.417,'North York'],[43.777,-79.25,'Scarborough'],[43.690,-79.320,'East York'],[43.675,-79.465,'West End']])label([lat,lon],name,'map-label');
        return;
      }
      if(zoom<13.2){
        label([43.6425,-79.4644],'High Park','map-label');
        label([43.681844,-79.340386],'Danforth','map-label');
        label([43.6541,-79.4509],'Roncesvalles','map-label');
        label([43.652,-79.385],'Downtown','map-label');
      }
      if($('lines').checked&&(mode==='walk'||zoom>=13.3)){
        for(const stop of Object.values(rail.stops).flat())label([stop.lat+.0016,stop.lon],stop.name,'stop');
      }
      for(const a of ordered){
        const name=shortNames[a.id]||a.name.replaceAll('-','–');
        if(zoom<13.2&&['066','087','086'].includes(a.id))continue;
        if(name.length>21&&zoom<13.25)continue;
        label(a.at,name,'map-label');
      }
    }
    function showBounds(key){
      focus=key;
      document.querySelectorAll('[data-bounds]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.bounds===key)));
    }
    function fit(key){
      map.fitBounds(bounds[key],{animate:false,paddingTopLeft:[16,61],paddingBottomRight:[16,76]});
      showBounds(key);
    }
    map.on('moveend',()=>{showBounds(null);drawNames();});
    map.on('zoomend',drawHouses);
    document.querySelectorAll('[data-bounds]').forEach(b=>b.onclick=()=>{
      const key=b.dataset.bounds;
      map.closePopup();
      fit(key);
      if(!L.latLngBounds(bounds[key]).contains(selected.pt)){
        const feature=areaById.get(key==='east'?'065':'088');
        choose({kind:'area',feature,pt:feature.properties.at});
      }
    });
    function layers(){
      if($('lines').checked)lineGroup.addTo(trains);else trains.clearLayers();
      drawCare();drawHouses();drawNames();
    }
    $('layers').onchange=ev=>{
      if(['infant','other'].includes(ev.target.id))careSaved=null;
      details();layers();
    };
    function update(key){
      const group=getGroup(key);
      mode=key;
      map.closePopup();
      const m=modes[key];
      if(group==='care'){
        if(!careSaved)careSaved=[$('infant').checked,$('other').checked];
        $('infant').checked=true;$('other').checked=false;
      }else if(careSaved){
        [$('infant').checked,$('other').checked]=careSaved;
        careSaved=null;
      }
      if(group==='homes')$('pins').checked=true;
      if(group==='walk')$('lines').checked=true;
      $('title').textContent=m.title;$('description').textContent=m.text;
      document.querySelectorAll('[data-view]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.view===group)));
      const buttons=views[group].length>1?views[group]:[];
      $('choice').innerHTML=buttons.map(k=>'<button data-key="'+k+'" aria-pressed="'+(k===key)+'">'+titles[k]+'</button>').join('');
      if(m.palette){
        const ticks=m.labels||['<'+m.cuts[0],...m.cuts.map((c,i)=>i===m.cuts.length-1?c+'+':c+'–'+m.cuts[i+1])];
        $('legend').innerHTML='<strong>'+m.units+'</strong><div class="swatches">'+m.palette.map(c=>'<span style="background:'+c+'"></span>').join('')+'</div><div class="numbers">'+ticks.map(t=>'<span>'+esc(t)+'</span>').join('')+'</div>';
      }else $('legend').innerHTML='<strong>Our shortlist</strong> · Numbers are homes.<br>Letters mark Samantha’s suggestions.';
      background.clearLayers();highlights.clearLayers();
      shadePane.style.opacity=mode==='walk'?'.64':'1';
      if(m.values){
        areaPolys.setStyle(f=>({fillColor:shade(field(f.properties,m),m)})).addTo(background);
        areaPolys.bringToBack();
      }else if(travel(mode)){
        raster[mode].addTo(background);
        const label=mode==='square'?'Nathan Phillips Square':'49 Spadina';
        pin(times[mode].target,'<span class="destination">★<span> &nbsp;'+label+'</span></span>',label).addTo(highlights).bindPopup('Destination · '+label);
      }else if(mode==='walk')walkLayer.addTo(background);
      details();layers();
      if(location.protocol.startsWith('http')&&location.hash!=='#'+mode)history.replaceState(null,'','#'+mode);
      document.body.dataset.ready=mode;
    }
    $('views').onclick=ev=>{if(ev.target.dataset.view)update(ev.target.dataset.view);};
    $('choice').onclick=ev=>{if(ev.target.dataset.key)update(ev.target.dataset.key);};
    window.addEventListener('hashchange',()=>{const key=location.hash.slice(1);if(key==='junction')junction();else if(Object.hasOwn(modes,key))update(key);});
    function junction(){
      const feature=areaById.get('090');
      update('kids');
      if(location.protocol.startsWith('http'))history.replaceState(null,'','#junction');
      map.fitBounds([[43.650,-79.49],[43.682,-79.445]],{padding:[35,55],animate:false});
      choose({kind:'area',feature,pt:feature.properties.at});
      $('map').scrollIntoView({block:'nearest'});
    }
    $('junction').onclick=ev=>{ev.preventDefault();junction();};
    fit('search');
    if(location.hash==='#junction')junction();
    else update(mode);
    $('loading').hidden=true;
    window.addEventListener('resize',()=>{const key=focus;map.invalidateSize({animate:false});if(key)fit(key);});
  }
  start().catch(error=>{
    console.error(error);
    $('loading').textContent='The map data could not load. Refresh the page to try again.';
  });
})();
