(function(){
  var real=window.fetch.bind(window);
  function J(o,s){return new Response(JSON.stringify(o),{status:s||200,headers:{"content-type":"application/json"}});}
  function hash(s){var h=0;for(var i=0;i<s.length;i++)h=(h*31+s.charCodeAt(i))>>>0;return h;}
  function store(){try{return JSON.parse(localStorage.getItem("demo_taken")||"{}");}catch(e){return{};}}
  function cairoToday(){return new Intl.DateTimeFormat("en-CA",{timeZone:"Africa/Cairo",year:"numeric",month:"2-digit",day:"2-digit"}).format(new Date());}
  function addDays(iso,n){var p=iso.split("-").map(Number);var d=new Date(Date.UTC(p[0],p[1]-1,p[2]+n));return d.toISOString().slice(0,10);}
  function taken(date){
    var h=hash(date),out=[7,12,19,21],i;
    out.push(8+(h%5)); out.push(16+(h%3)); out.push(22+(h%2)); if(h%3===0)out.push(1+(h%4));
    var s=store()[date]||[]; for(i=0;i<s.length;i++)out.push(s[i]);
    return Array.from(new Set(out)).sort(function(a,b){return a-b;});
  }
  var me={customer:{username:"demo",name:"Demo Player",phone:"01000000000"}};
  window.fetch=function(input,init){
    var url=typeof input==="string"?input:(input&&input.url)||"";
    var u;try{u=new URL(url,location.href);}catch(e){return real(input,init);}
    if(u.origin!==location.origin||u.pathname.indexOf("/api/")!==0)return real(input,init);
    var p=u.pathname,m=((init&&init.method)||"GET").toUpperCase();
    if(p==="/api/slots"){
      var d=u.searchParams.get("date")||"",t=cairoToday();
      return Promise.resolve(J({date:d,today:t,last:addDays(t,6),taken:taken(d)}));
    }
    if(p==="/api/book"&&m==="POST"){
      var b={};try{b=JSON.parse(init.body);}catch(e){}
      var st=store();(st[b.date]=st[b.date]||[]).push(b.hour);localStorage.setItem("demo_taken",JSON.stringify(st));
      var price=(b.hour>=6&&b.hour<17)?200:300;
      var code="DEMO-"+(hash(b.date+b.hour)%9000+1000);
      return Promise.resolve(J({ok:true,booking:{code:code,hour:b.hour,price:price,date:b.date}},201));
    }
    if(p==="/api/account/me")return Promise.resolve(J(me));
    if(p==="/api/account/bookings")return Promise.resolve(J({bookings:[]}));
    return Promise.resolve(J({error:"demo_preview"},401));
  };
})();
