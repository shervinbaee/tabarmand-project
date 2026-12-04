/*
  Similarity engine (no DOM access).

  1. Every date type is a vector of feature scores (softness, sweetness, colour depth, shelf life, size).
  2. Each feature is standardised across all types: (x - mean) / standard deviation,
     so no single feature dominates the comparison.
  3. The similarity of two types is the cosine of their vectors:
        cos(a, b) = (a . b) / (|a| |b|)
     It lies between -1 and 1. Negative values count as zero when shown as a percentage.
*/
window.Tabarmand=window.Tabarmand||{};
(function(){
  'use strict';

  /* a suggestion must be at least this similar to be offered (the single nearest is always kept) */
  var MIN_SIM=0.5;

  /* returns {S: n x n similarity matrix, Z: standardised vectors} */
  function build(types,feats){
    var n=types.length,m=feats.length,mean=[],sd=[],Z=[],S=[],i,j,k;
    for(k=0;k<m;k++){
      var key=feats[k][0],sum=0,sq=0;
      types.forEach(function(v){sum+=v[key];});
      mean[k]=sum/n;
      types.forEach(function(v){sq+=Math.pow(v[key]-mean[k],2);});
      sd[k]=Math.sqrt(sq/n)||1;
    }
    types.forEach(function(v){Z.push(feats.map(function(f,q){return (v[f[0]]-mean[q])/sd[q];}));});
    for(i=0;i<n;i++){
      S[i]=[];
      for(j=0;j<n;j++){
        var dot=0,a=0,b=0;
        for(k=0;k<m;k++){dot+=Z[i][k]*Z[j][k];a+=Z[i][k]*Z[i][k];b+=Z[j][k]*Z[j][k];}
        S[i][j]=dot/((Math.sqrt(a)*Math.sqrt(b))||1);
      }
    }
    return {S:S,Z:Z};
  }

  /* all other types ordered from nearest to farthest: [{j, s}] */
  function rank(S,i){
    var out=[];
    S[i].forEach(function(s,j){if(j!==i)out.push({j:j,s:s});});
    out.sort(function(a,b){return b.s-a.s;});
    return out;
  }

  function pct(c){return Math.round(Math.max(0,c)*100);}

  /* keeps only close matches; falls back to the single nearest one */
  function pickGood(sorted){
    var good=sorted.filter(function(r){return r.s>=MIN_SIM;});
    return good.length?good:sorted.slice(0,1);
  }

  /* which features two types share and where they differ most */
  function why(types,feats,i,j){
    var a=types[i],b=types[j];
    var d=feats.map(function(f){return {n:f[1],d:Math.abs(a[f[0]]-b[f[0]])};});
    d.sort(function(x,y){return x.d-y.d;});
    var same=d.filter(function(x){return x.d<=1;}).slice(0,2).map(function(x){return x.n;});
    var far=d[d.length-1];
    return {same:same.join(' و '),diff:far.d>=2?far.n:''};
  }

  function whyText(w){
    var s=(w.same?w.same+' نزدیک است':'')+(w.diff?(w.same?'؛ ':'')+'بیشترین تفاوت: '+w.diff:'');
    return s?s+'.':'پروفایل کلی کیفیت شبیه است.';
  }

  window.Tabarmand.similarity={MIN_SIM:MIN_SIM,build:build,rank:rank,pct:pct,pickGood:pickGood,why:why,whyText:whyText};
})();
