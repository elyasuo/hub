var CACHE='hub-v6';
var FILES=['./','./index.html','./manifest.webmanifest','./icon-192.png','./icon-512.png'];
self.addEventListener('install',function(e){
  e.waitUntil(caches.open(CACHE).then(function(c){return c.addAll(FILES);}).then(function(){return self.skipWaiting();}));
});
self.addEventListener('activate',function(e){
  e.waitUntil(caches.keys().then(function(ks){
    return Promise.all(ks.filter(function(k){return k!==CACHE;}).map(function(k){return caches.delete(k);}));
  }).then(function(){return self.clients.claim();}).then(function(){
    return self.clients.matchAll({type:'window'});
  }).then(function(cs){
    cs.forEach(function(c){
      try{if(c.navigate){c.navigate(c.url).catch(function(){});}}catch(err){}
    });
  }));
});
self.addEventListener('message',function(e){
  if(e.data==='skip-waiting'){self.skipWaiting();}
});
self.addEventListener('fetch',function(e){
  if(e.request.method!=='GET'){return;}
  var u=new URL(e.request.url);
  if(u.origin!==location.origin){return;}
  if(e.request.mode==='navigate'){
    e.respondWith(
      fetch(new Request(u.origin+u.pathname+(u.search?u.search+'&':'?')+'b='+Date.now(),{cache:'no-store',credentials:'same-origin',redirect:'follow'}))
        .then(function(res){
          if(res&&res.ok){var copy=res.clone();caches.open(CACHE).then(function(c){c.put('./index.html',copy);});}
          return res;
        })
        .catch(function(){return caches.match('./index.html');})
    );
    return;
  }
  e.respondWith(
    caches.match(e.request).then(function(hit){
      if(hit){return hit;}
      return fetch(e.request).then(function(res){
        var copy=res.clone();
        caches.open(CACHE).then(function(c){c.put(e.request,copy);});
        return res;
      }).catch(function(){return caches.match('./index.html');});
    })
  );
});
