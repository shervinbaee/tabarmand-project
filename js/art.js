/* Vector artwork builders (returns SVG markup strings) and 5-axis Radar Chart. */
(function(W){
  'use strict';

  function artSvg(p){
    var a=p.art,d=a.d,sy=a.thin?.48:.58;
    /* Soft luminous Liquid Glass plate base (viewBox 0 0 240 180 in app.js, no duplicate IDs) */
    var plate='<ellipse cx="120" cy="108" rx="84" ry="44" fill="#120B07" fill-opacity=".22"/>'+
              '<ellipse cx="120" cy="100" rx="80" ry="40" fill="#fff" fill-opacity=".26" stroke="#F2C97D" stroke-opacity=".28" stroke-width="1.2"/>'+
              '<ellipse cx="110" cy="92" rx="54" ry="22" fill="#FFF8E7" fill-opacity=".22"/>';
    if(a.type==='dates'){
      return plate+
        '<g style="--d:'+d+'">'+
          '<use href="#dateG" transform="translate(86 88) rotate(-18) scale(.56 '+sy+')"/>'+
          '<use href="#dateG" transform="translate(152 86) rotate(14) scale(.56 '+sy+')"/>'+
          '<use href="#dateG" transform="translate(118 108) rotate(4) scale(.62 '+(sy+.04)+')"/>'+
        '</g>';
    }
    if(a.type==='stuffed'){
      return plate+
        '<g style="--d:'+d+'">'+
          '<use href="#dateG" transform="translate(92 98) rotate(-14) scale(.58 .56)"/>'+
          '<use href="#walnutG" transform="translate(92 95)"/>'+
          '<use href="#dateG" transform="translate(150 96) rotate(12) scale(.58 .56)"/>'+
          '<use href="#walnutG" transform="translate(150 93)"/>'+
        '</g>';
    }
    if(a.type==='jar'){
      return '<ellipse cx="120" cy="144" rx="54" ry="12" fill="#000" fill-opacity=".22"/>'+
        '<ellipse cx="120" cy="142" rx="46" ry="8" fill="#F2C97D" fill-opacity=".18"/>'+
        '<use href="#jarG" transform="translate(120 98)"/>'+
        '<g style="--d:'+d+'"><use href="#dateG" transform="translate(66 128) rotate(-16) scale(.38 .36)"/></g>';
    }
    return '<ellipse cx="120" cy="134" rx="68" ry="16" fill="#000" fill-opacity=".24"/>'+
      '<ellipse cx="120" cy="132" rx="58" ry="11" fill="#F2C97D" fill-opacity=".18"/>'+
      '<g style="--d:'+d+'"><use href="#boxG" transform="translate(120 96)"/></g>';
  }

  function miniSvg(p){
    var a=p.art,d=a.d,sy=a.thin?.34:.42,body;
    if(a.type==='jar')body='<use href="#jarG" transform="translate(30 33) scale(.48)"/>';
    else if(a.type==='box')body='<g style="--d:'+d+'"><use href="#boxG" transform="translate(30 31) scale(.44)"/></g>';
    else body='<g style="--d:'+d+'"><use href="#dateG" transform="translate(30 31) rotate(-16) scale(.42 '+sy+')"/></g>';
    return '<svg viewBox="0 0 60 60" aria-hidden="true"><rect width="60" height="60" fill="'+a.tile+'"/>'+
           '<circle cx="30" cy="30" r="24" fill="#fff" fill-opacity=".16" stroke="#F2C97D" stroke-opacity=".24" stroke-width="1"/>'+
           body+'</svg>';
  }

  function typeArt(v){
    var sy=v.thin?.48:.62;
    return '<svg viewBox="0 0 80 80" aria-hidden="true">'+
      '<ellipse cx="40" cy="54" rx="26" ry="10" fill="#000" fill-opacity=".18"/>'+
      '<circle cx="40" cy="40" r="32" fill="#fff" fill-opacity=".18" stroke="#F2C97D" stroke-opacity=".26" stroke-width="1"/>'+
      '<g style="--d:'+v.d+'"><use href="#dateG" transform="translate(40 41) rotate(-20) scale(.62 '+sy+')"/></g></svg>';
  }

  /* Pure 5-axis SVG Radar Chart for pairwise date comparison in #map (uses typeA.n and b.n) */
  function radarSvg(typeA,typeB,feats){
    if(!typeA||!feats||!feats.length)return '';
    var b=typeB||typeA;
    var nameA=typeA.n||typeA.name||'';
    var nameB=b.n||b.name||'';
    var n=feats.length;
    var cx=130,cy=108,R=68;
    var step=(Math.PI*2)/n;
    var start=-Math.PI/2;

    function pt(idx,val){
      var ang=start+idx*step;
      var r=(Math.max(0,Math.min(5,val))/5)*R;
      var x=cx+r*Math.cos(ang);
      var y=cy+r*Math.sin(ang);
      return [Math.round(x*10)/10,Math.round(y*10)/10];
    }

    var s='<svg class="radar-svg" viewBox="0 0 260 242" role="img" aria-label="نمودار راداری مقایسه‌ی ۵ ویژگی '+nameA+' و '+nameB+'">'+
      '<circle cx="'+cx+'" cy="'+cy+'" r="'+(R+8)+'" fill="#F2C97D" fill-opacity=".07"/>';

    for(var lvl=1;lvl<=5;lvl++){
      var ringPts=[];
      for(var i=0;i<n;i++)ringPts.push(pt(i,lvl).join(','));
      s+='<polygon class="rd-ring'+(lvl===5?' rd-outer':'')+'" points="'+ringPts.join(' ')+'"/>';
    }

    for(var k=0;k<n;k++){
      var endPt=pt(k,5);
      s+='<line class="rd-axis" x1="'+cx+'" y1="'+cy+'" x2="'+endPt[0]+'" y2="'+endPt[1]+'"/>';
      var lblAng=start+k*step;
      var lr=R+21;
      var lx=Math.round((cx+lr*Math.cos(lblAng))*10)/10;
      var ly=Math.round((cy+lr*Math.sin(lblAng))*10)/10;
      var dy=k===0?-2:(Math.sin(lblAng)>0.3?5:3);
      s+='<text class="rd-lbl" x="'+lx+'" y="'+(ly+dy)+'" text-anchor="middle">'+feats[k][1]+'</text>';
    }

    var ptsB=[],dotsB='';
    for(var j=0;j<n;j++){
      var keyB=feats[j][0];
      var pB=pt(j,b[keyB]||0);
      ptsB.push(pB.join(','));
      dotsB+='<circle class="rd-dot-b" cx="'+pB[0]+'" cy="'+pB[1]+'" r="3.4"/>';
    }
    s+='<polygon class="rd-poly-b" points="'+ptsB.join(' ')+'"/>'+dotsB;

    var ptsA=[],dotsA='';
    for(var m=0;m<n;m++){
      var keyA=feats[m][0];
      var pA=pt(m,typeA[keyA]||0);
      ptsA.push(pA.join(','));
      dotsA+='<circle class="rd-dot-a" cx="'+pA[0]+'" cy="'+pA[1]+'" r="3.8"/>';
    }
    s+='<polygon class="rd-poly-a" points="'+ptsA.join(' ')+'"/>'+dotsA;

    s+='<g class="rd-leg" transform="translate(130 226)">'+
      '<g transform="translate(54 0)">'+
        '<circle cx="0" cy="-4" r="4.5" class="rd-dot-a"/>'+
        '<text x="-10" y="0" text-anchor="start" class="rd-leg-txt">'+nameA+'</text>'+
      '</g>'+
      '<g transform="translate(-32 0)">'+
        '<circle cx="0" cy="-4" r="4.5" class="rd-dot-b"/>'+
        '<text x="-10" y="0" text-anchor="start" class="rd-leg-txt">'+nameB+'</text>'+
      '</g>'+
    '</g></svg>';
    return s;
  }

  function bunch(){
    var f='',a=[-84,-60,-36,-14,14,36,60,84];
    for(var i=0;i<a.length;i++){
      var c=i%2?'#2F5233':'#3F6B3A',sc=1.45-(Math.abs(a[i])/220);
      f+='<g class="frond" style="animation-delay:'+(-i*.6)+'s"><use href="#leafP" transform="translate(205 152) rotate('+a[i]+') scale('+sc.toFixed(2)+')" fill="'+c+'"/></g>';
    }
    var cols=['#220E06','#32160B','#442010','#5B2C13','#743A16','#3A1A0E','#2A1208'];
    var xs=[-96,-64,-32,0,32,64,96],counts=[3,4,5,5,5,4,3],st='',k=0;
    for(var s=0;s<xs.length;s++){
      var x=205+xs[s],top=166+Math.abs(xs[s])*.18,n=counts[s],bottom=top+(n-1)*44;
      st+='<g class="strand" style="animation-delay:'+(-s*.8)+'s">';
      st+='<path d="M205 152Q'+((205+x)/2)+' '+(top-8)+' '+x+' '+bottom+'" fill="none" stroke="#B97818" stroke-width="3" stroke-linecap="round"/>';
      for(var j=0;j<n;j++){
        var y=top+j*44,ang=(xs[s]<0?70:xs[s]>0?-70:85)+(j%2?8:-8),col=cols[(k++)%cols.length];
        var fx=((k%2?1:-1)*(10+(k*11)%27))+'px',fr=((k%2?-1:1)*(45+(k*37)%96))+'deg';
        st+='<g class="date-slot" transform="translate('+x+' '+y+')"><g class="pick-date" style="--d:'+col+';--fx:'+fx+';--fr:'+fr+'"><use href="#dateG" transform="rotate('+ang+') scale(.44 .42)"/></g></g>';
      }
      st+='</g>';
    }
    return '<circle class="disc" cx="205" cy="272" r="172" fill="#F2C97D" fill-opacity=".18"/>'+
           '<circle class="disc" cx="205" cy="272" r="148" fill="#E3A63A" fill-opacity=".28" stroke="#F2C97D" stroke-opacity=".26" stroke-width="1.2"/>'+
           f+
           '<path d="M205 96L205 162" stroke="#9B6012" stroke-width="9" stroke-linecap="round"/>'+
           '<circle cx="205" cy="152" r="11" fill="#C9872B"/><circle cx="205" cy="152" r="5.5" fill="#F2C97D"/>'+
           st;
  }

  function drift(){
    var L=[[6,15,17,-2,'40px','210deg','#2F5233'],[16,12,21,-9,'-35px','-190deg','#C98419'],[28,17,19,-5,'50px','240deg','#3F6B3A'],[41,13,23,-14,'-40px','-220deg','#B06A12'],[55,16,18,-7,'30px','180deg','#2F5233'],[68,12,22,-12,'-45px','-200deg','#C98419'],[80,15,20,-4,'35px','220deg','#3F6B3A'],[92,13,24,-16,'-30px','-170deg','#2F5233']];
    var h='';
    for(var i=0;i<L.length;i++){
      var r=L[i];
      h+='<svg class="dl" viewBox="-16 -102 32 104" style="--x:'+r[0]+'%;--s:'+r[1]+'px;--t:'+r[2]+'s;--dl:'+r[3]+'s;--dx:'+r[4]+';--r:'+r[5]+';--c:'+r[6]+'"><use href="#leafP"/></svg>';
    }
    return h;
  }

  W.Tabarmand=W.Tabarmand||{};
  W.Tabarmand.art={artSvg:artSvg,miniSvg:miniSvg,typeArt:typeArt,radarSvg:radarSvg,bunch:bunch,drift:drift};
})(window);
