(function(){
"use strict";
  var audioCtx = null;
  var master = null;

  function getAudio() {
    if (!audioCtx) {
      var AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      audioCtx = new AC();
      master = audioCtx.createGain();
      master.gain.value = 0.22;
      master.connect(audioCtx.destination);
    }
    if (audioCtx.state === "suspended") audioCtx.resume();
    return audioCtx;
  }

  function tone(freq, start, dur, type, vol, slideTo) {
    var ac = getAudio();
    if (!ac) return;
    var t = ac.currentTime + start;
    var osc = ac.createOscillator();
    var gain = ac.createGain();
    osc.type = type || "square";
    osc.frequency.setValueAtTime(freq, t);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.exponentialRampToValueAtTime(vol || 0.5, t + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    osc.connect(gain);
    gain.connect(master);
    osc.start(t);
    osc.stop(t + dur + 0.02);
  }

  function notes(list, step, dur, type, vol, delay) {
    list.forEach(function (f, i) { tone(f, (delay || 0) + i * step, dur, type, vol); });
  }

  var sounds = {
    tap: function () { tone(700, 0, 0.04, "triangle", 0.4); },
    createRoom: function () { notes([392, 523, 659, 784], 0.09, 0.16, "square", 0.25); notes([1047, 1568], 0, 0.45, "triangle", 0.2, 0.36); },
    enterRoom: function () { notes([523, 784], 0.13, 0.22, "triangle", 0.5); tone(1047, 0.26, 0.3, "triangle", 0.35); },
    exitRoom: function () { notes([659, 494, 330], 0.11, 0.18, "triangle", 0.45); },
    playerJoin: function () { notes([988, 1319], 0.1, 0.14, "sine", 0.6); },
    playerLeft: function () { notes([740, 494], 0.12, 0.16, "sine", 0.6); },
    openHelp: function () { tone(330, 0, 0.22, "sine", 0.6, 990); tone(1320, 0.2, 0.15, "triangle", 0.25); },
    closeHelp: function () { tone(990, 0, 0.22, "sine", 0.6, 330); },
    openEditor: function () { notes([587, 740, 880], 0.07, 0.1, "triangle", 0.45); },
    back: function () { tone(520, 0, 0.14, "triangle", 0.45, 260); },
    idea: function () { notes([1319, 1661, 1976, 2637], 0.05, 0.12, "sine", 0.35); },
    option: function () { tone(600, 0, 0.06, "square", 0.2, 750); },
    check: function () { notes([740, 1109], 0.06, 0.08, "square", 0.22); },
    uncheck: function () { notes([1109, 740], 0.06, 0.08, "square", 0.22); },
    save: function () { notes([523, 1047], 0.08, 0.1, "square", 0.25); tone(1568, 0.16, 0.18, "triangle", 0.3); },
    prev: function () { notes([880, 587], 0.07, 0.09, "square", 0.2); },
    publish: function () { tone(300, 0, 0.3, "sawtooth", 0.15, 1200); notes([1047, 1319, 1568], 0, 0.4, "triangle", 0.25, 0.3); },
    remove: function () { tone(400, 0, 0.2, "sawtooth", 0.25, 80); },
    share: function () { notes([880, 1175, 1760], 0.06, 0.09, "sine", 0.5); },
    success: function () { notes([659, 988], 0.09, 0.14, "triangle", 0.5); },
    warn: function () { notes([466, 466], 0.16, 0.11, "square", 0.3); },
    error: function () { notes([196, 147], 0.15, 0.2, "sawtooth", 0.35); },
    dismiss: function () { tone(450, 0, 0.05, "sine", 0.5, 300); },
    startQuiz: function () { notes([440, 554, 659, 880], 0.07, 0.12, "square", 0.3); tone(1760, 0.28, 0.25, "triangle", 0.3); },
    next: function () { notes([660, 990], 0.08, 0.09, "square", 0.25); },
    correct: function () { notes([784, 1047], 0.1, 0.2, "square", 0.35); tone(2093, 0.1, 0.25, "triangle", 0.15); },
    wrong: function () { tone(220, 0, 0.28, "sawtooth", 0.35, 110); tone(233, 0, 0.28, "square", 0.15, 116); },
    bigger: function () { tone(520, 0, 0.09, "square", 0.25, 880); },
    smaller: function () { tone(880, 0, 0.09, "square", 0.25, 520); },
    roomLost: function () { notes([392, 330, 262], 0.2, 0.18, "sawtooth", 0.3); tone(196, 0.6, 0.7, "sawtooth", 0.35, 55); },
    victory: function () {
      notes([523, 659, 784], 0.12, 0.12, "square", 0.3);
      tone(1047, 0.36, 0.2, "square", 0.3);
      tone(784, 0.6, 0.12, "square", 0.3);
      notes([1047, 1319, 1568], 0, 0.9, "triangle", 0.25, 0.75);
      tone(523, 0.75, 0.9, "square", 0.15);
    }
  };

  function play(name) {
    if (navigator.userActivation && !navigator.userActivation.hasBeenActive) return;
    try { sounds[name](); } catch (e) {}
  }


var KEY="AIzaSyCIglkjTfUchzVlwkckQ7vyPsRXwxJ1KTo",
    DOC_ROOT="https://firestore.googleapis.com/v1/projects/friend-duel/databases/(default)/documents/",
    BASE=DOC_ROOT+"salas/",
    USERS=DOC_ROOT+"usuarios/",
    MIN=1,
    MAX_AI_QUESTIONS=20;
firebase.initializeApp({apiKey:KEY,authDomain:"friend-duel.firebaseapp.com",projectId:"friend-duel"});
var IDEAS=["Qual dessas comidas eu jamais comeria?","O que eu faria primeiro se ganhasse na loteria?","Qual matéria ou assunto eu menos suporto?","Qual foi o maior mico que eu já paguei?","Qual superpoder eu escolheria ter?","O que me tira do sério em 5 segundos?","Qual filme ou série eu já assisti várias vezes?","Qual mania estranha eu tenho?","Para onde eu viajaria se pudesse ir amanhã?","Qual é o meu maior medo?","O que eu levaria para uma ilha deserta?","Qual música eu canto mesmo sem saber a letra?","Qual comida eu comeria todos os dias?","O que eu queria ser quando era criança?","Qual desculpa eu mais uso para não sair de casa?","O que eu faço quando ninguém está olhando?","Qual animal eu teria como bicho de estimação?","Qual tarefa de casa eu mais detesto?","Qual seria o meu último pedido de lanche?","Em um apocalipse zumbi, qual seria o meu papel?"],lastIdea=-1;
var $=function(i){return document.getElementById(i)};
var store={get:function(k){try{return JSON.parse(localStorage.getItem(k))}catch(e){return null}},set:function(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}};
var auth=null,room="",me=null,busy=false;

function esc(t){return String(t).replace(/[&<>"]/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]})}
function normalize(t){return String(t).normalize("NFD").replace(/[\u0300-\u036f]/g,"").trim().toLowerCase()}
function canonical(t,isNumber){var v=normalize(t);return isNumber?v.replace(",",".").replace(/^0+(?=\d)/,""):v}
function nameKey(n){return normalize(n).replace(/[^a-z0-9]/g,"")}
function perguntas(n){return n+(n===1?" pergunta":" perguntas")}
function linkedQuiz(){return(/[#&]quiz=([a-z0-9]+)/.exec(location.hash)||[])[1]}
function shareQuiz(q){
  var url=location.href.split("#")[0]+"#sala="+room+"&quiz="+q.id;
  play("share");
  var copy=navigator.clipboard?navigator.clipboard.writeText(url):Promise.reject();
  if(navigator.share)navigator.share({text:'Desafio do Duelo de Amigos! Responda ao quiz "'+q.title+'": '+url}).catch(function(){});
  copy.then(function(){say("Link do quiz copiado.","good","none")},function(){if(!navigator.share)say(url)});
}
function say(t,kind,sound){var cue=sound||{good:"success",warn:"warn",bad:"error"}[kind];if(cue&&cue!=="none")play(cue);$("msg").textContent="";$("msg").className=kind||"";setTimeout(function(){$("msg").textContent=t},50)}
function invalid(id,msg){say(msg,"warn");var e=$(id);if(!e)return;if(e.tagName==="INPUT")e.setAttribute("aria-invalid","true");e.focus()}
function show(title,html){live=false;$("view").innerHTML='<h1 tabindex="-1">'+esc(title)+"</h1>"+html;$("msg").textContent="";scrollTo(0,0);$("view").firstChild.focus()}
function on(id,fn,sound){$(id).onclick=function(){if(busy)return;if(sound!=="none")play(sound||"tap");fn()}}
function run(p){busy=true;say("Aguarde…");return p.then(function(){busy=false;if($("msg").textContent==="Aguarde…")$("msg").textContent=""},function(e){busy=false;if(e.field)return invalid(e.field,e.friendly);say(e.friendly||"Não deu certo. Confira a internet e tente de novo.","bad")})}
function fail(t,field){var e=new Error(t);e.friendly=t;e.field=field;throw e}
var scr="home",popHook=null,helpBack=null,helpFrom="",teardown=null,backing=false,seq=0,RANK={login:0,home:1,lobby:2,grid:3,editor:3,answer:3,help:4};
function goBack(){if(backing)return;backing=true;setTimeout(function(){backing=false},500);history.back()}
function popTo(fn,floor){
  var s=history.state&&history.state.s;
  if(!s||s===floor)return Promise.resolve().then(fn);
  return new Promise(function(res,rej){
    var h=function(){try{res(fn())}catch(e){rej(e)}};
    popHook=h;history.back();
    setTimeout(function(){if(popHook===h){popHook=null;h()}},900);
  });
}
function goHome(){live=false;names=null;store.set("sala.inRoom",false);history.replaceState({s:"home"},"",location.pathname);home()}
function toHome(fn){live=false;store.set("sala.inRoom",false);return popTo(function(){goHome();if(fn)fn()},"home")}
function lobbyEntry(id){var s=history.state&&history.state.s,u="#sala="+id;
  if(!s||s==="home")history.pushState({s:"lobby"},"",u);else history.replaceState({s:"lobby"},"",u)}
function startAnswer(q){history.pushState({s:"answer"},"");answer(q)}
function openEditor(q){history.pushState({s:"editor"},"");editor(q)}
function onPop(e){
  if(popHook){var h=popHook;popHook=null;h();return}
  var t=e.state&&e.state.s;if(!t)return;
  var from=scr,fb=helpBack,ff=helpFrom;
  helpBack=null;
  if(from==="help"&&fb&&ff===t){play("closeHelp");fb();return}
  if(t===from&&t!=="help")return;
  if(RANK[t]>RANK[from]){popHook=function(){};history.back();return}
  seq++;
  if((from==="editor"||(from==="help"&&ff==="editor"))&&teardown){teardown();teardown=null}
  var snd=from==="help"?"closeHelp":"back";
  if(t==="home"){play(snd);goHome();return}
  if(t==="login"){play(snd);if(auth)home();else loginScreen();return}
  if(!room||!me){goHome();return}
  if(t==="grid"){play(snd);run(quizGrid());return}
  if(t!=="lobby")history.replaceState({s:"lobby"},"");
  play(snd);run(lobby());
}
addEventListener("popstate",onPop);

function token(){
  var u=firebase.auth().currentUser;
  if(!u)return Promise.reject(Object.assign(new Error("not-logged-in"),{friendly:"Faça login para continuar."}));
  return u.getIdToken();
}
function rawApi(url,opt){
  return token().then(function(t){opt=opt||{};opt.headers={Authorization:"Bearer "+t,"Content-Type":"application/json"};
    return fetch(url,opt)}).then(function(r){
    if(r.status===404)return null;if(!r.ok){var e=new Error(r.status);e.status=r.status;throw e}return r.json()});
}
function api(path,opt,query){return rawApi(BASE+path+(query||""),opt)}
function read(doc){var o={id:doc.name.split("/").pop()};for(var k in doc.fields)o[k]=doc.fields[k].stringValue;return o}
function get(path){return api(path).then(function(d){return d&&read(d)})}
function list(path){return api(path,null,"?pageSize=300").then(function(d){return((d&&d.documents)||[]).map(read)})}
function write(path,data,isNew){var f={};for(var k in data)f[k]={stringValue:String(data[k])};return api(path,{method:"PATCH",body:JSON.stringify({fields:f})},isNew?"?currentDocument.exists=false":"")}
function newId(){return Array.from(crypto.getRandomValues(new Uint8Array(12)),function(b){return"abcdefghijkmnpqrstuvwxyz23456789"[b%32]}).join("")}

function syncProfile(){
  if(!auth)return Promise.resolve();
  var uid=auth.uid;
  var name=store.get("sala.name")||"";
  var rooms=store.get("sala.rooms")||[];
  var f={name:{stringValue:String(name)},rooms:{stringValue:JSON.stringify(rooms)}};
  return rawApi(USERS+uid,{method:"PATCH",body:JSON.stringify({fields:f})}).catch(function(){});
}
function loadProfile(){
  if(!auth)return Promise.resolve();
  var uid=auth.uid;
  return rawApi(USERS+uid).then(function(doc){
    if(!auth||auth.uid!==uid)return;
    if(!doc)return;
    var p=read(doc);
    if(p.name&&nameKey(p.name))store.set("sala.name",p.name);
    if(p.rooms){
      try{
        var r=JSON.parse(p.rooms);
        if(Array.isArray(r)){
          store.set("sala.rooms",r);
          if(r.length&&!store.get("sala.last"))store.set("sala.last",r[0].id);
        }
      }catch(e){}
    }
  }).catch(function(){});
}

function short(list,w){
  if(list.length>3){var r=list.length-3;return list.slice(0,3).join(", ")+" e mais "+r+" "+(r===1?w[0]:w[1])}
  return list.length>1?list.slice(0,-1).join(", ")+" e "+list[list.length-1]:(list[0]||"");
}
function remember(id,m){
  var l=(store.get("sala.rooms")||[]).filter(function(x){return!(x.id===id&&x.key===m.key)});
  l.unshift({id:id,key:m.key,name:m.name});
  store.set("sala.rooms",l.slice(0,40));
  syncProfile();
}
function forget(id,k){
  var prev=store.get("sala.rooms")||[];
  var next=prev.filter(function(x){return!(x.id===id&&x.key===k)});
  store.set("sala.rooms",next);
  if(prev.length!==next.length)syncProfile();
}
function whenDenied(promise,fallback){
  return promise.catch(function(err){
    if(err&&(err.status===403||err.status===401))return fallback;
    throw err;
  });
}
function describe(e){
  return Promise.all([whenDenied(get(e.id),null),whenDenied(list(e.id+"/names"),[]),whenDenied(list(e.id+"/quizzes"),[])]).then(function(a){
    if(!a[0]||!a[1].some(function(p){return p.uid===e.key})){forget(e.id,e.key);return null}
    return{e:e,host:a[0].host,people:a[1],quizzes:a[2]};
  },function(){return{e:e,err:true}});
}
function roomCard(it){
  var e=it.e,id=esc(e.id),k=esc(e.key),nm=esc(e.name),btn='data-room="'+id+'" data-key="'+k+'"';
  if(it.err)return'<div class="card"><h3>Sala sem detalhes</h3><p>Não consegui carregar os detalhes agora.</p><button type="button" '+btn+">Entrar nessa sala como "+nm+"</button></div>";
  var mine=it.host===e.key,h=it.people.filter(function(p){return p.uid===it.host})[0],
    pl=it.people.map(function(p){return p.name}).sort(function(a,b){return a.localeCompare(b,"pt-BR")}).map(esc),
    ti=it.quizzes.map(function(q){return q.title}).sort(function(a,b){return a.localeCompare(b,"pt-BR")}).map(esc),
    np=pl.length,nq=ti.length,
    title=mine?"Sua sala":"Sala de "+(h?esc(h.name):"quem já saiu");
  return'<div class="card"><h3>'+title+"</h3><p>"+np+(np===1?" jogador: ":" jogadores: ")+short(pl,["pessoa","pessoas"])+".</p><p>"+
    (nq?nq+(nq===1?" quiz: ":" quizzes: ")+short(ti,["quiz","quizzes"])+".":"Nenhum quiz ainda.")+"</p><p>Você entra como <strong>"+nm+"</strong>.</p>"+
    '<button type="button" class="primary" '+btn+">Entrar na "+(mine?"sua sala":"sala de "+(h?esc(h.name):"quem já saiu"))+": "+np+(np===1?" jogador":" jogadores")+", "+nq+(nq===1?" quiz":" quizzes")+"</button></div>";
}
function myRooms(){
  var box=$("myrooms"),all=(store.get("sala.rooms")||[]).filter(function(x){return!auth||x.key===auth.uid});
  if(!box||!all.length)return;
  box.innerHTML="<p>Procurando suas salas…</p>";
  box.onclick=function(ev){
    var b=ev.target.closest("button");if(!b||busy)return;
    var en=(store.get("sala.rooms")||[]).filter(function(x){return x.id===b.dataset.room&&x.key===b.dataset.key})[0];
    if(!en)return;play("tap");$("name").value=en.name;run(join(en.id));
  };
  Promise.all(all.slice(0,6).map(describe)).then(function(items){
    if($("myrooms")!==box||scr!=="home")return;
    items=items.filter(Boolean);
    box.innerHTML=items.length?"<h2>Suas salas ("+items.length+")</h2>"+items.map(roomCard).join(""):"";
  });
}
function rename(){
  var name=$("newName").value.trim(),key=nameKey(name),rooms=(store.get("sala.rooms")||[]).filter(function(x){return x.key===auth.uid});
  if(!key)return invalid("newName","Escreva o novo nome, com letras ou números.");
  run(token().then(function(){return Promise.all(rooms.map(function(r){return list(r.id+"/names")}))}).then(function(all){
    if(rooms.some(function(r,i){return all[i].some(function(p){return p.uid!==auth.uid&&nameKey(p.name)===key})}))fail("Já existe alguém com esse nome em uma das suas salas.","newName");
    return Promise.all(rooms.map(function(r,i){
      if(!all[i].some(function(p){return p.uid===auth.uid}))return;
      return write(r.id+"/names/"+auth.uid,{uid:auth.uid,name:name}).then(function(){return list(r.id+"/quizzes")}).then(function(found){
        return Promise.all(found.filter(function(q){return q.k===auth.uid}).map(function(q){return write(r.id+"/quizzes/"+q.id,{k:q.k,name:name,title:q.title,q:q.q,ai:q.ai||""})}));
      }).then(function(){r.name=name;return api(r.id,{method:"PATCH",body:JSON.stringify({fields:{v:{stringValue:newId()}}})},"?updateMask.fieldPaths=v&currentDocument.exists=true")});
    }));
  }).then(function(){
    store.set("sala.rooms",rooms);store.set("sala.name",name);
    return syncProfile();
  }).then(function(){
    home();say("Nome alterado para "+name+".","good");
  }));
}
function loadingScreen(){
  scr="login";live=false;names=null;
  show("Duelo de Amigos","<p>Carregando…</p>");
}
function loginScreen(){
  scr="login";live=false;names=null;
  history.replaceState({s:"login"},"");
  show("Duelo de Amigos",
    "<p>Entre com sua conta Google para jogar com seus amigos.</p>"+
    '<button type="button" class="primary" id="googleLogin">Entrar com Google</button>');
  on("googleLogin",function(){
    var provider=new firebase.auth.GoogleAuthProvider();
    firebase.auth().signInWithPopup(provider).catch(function(e){
      if(e&&e.code&&/popup-blocked|operation-not-supported/i.test(e.code)){
        firebase.auth().signInWithRedirect(provider);
      }else{
        say("Não deu certo entrar. Tente de novo.","bad");
      }
    });
  },"tap");
}
function home(){scr="home";live=false;names=null;
  history.replaceState({s:"home"},"");
  var linked=(/sala=([a-z0-9]+)/.exec(location.hash)||[])[1],last=linked||store.get("sala.last"),showHelp=!linked||!!store.get("sala.name"),saved=store.get("sala.name")||"",locked=!!nameKey(saved);
  var account=auth?'<p>Conectado como <strong>'+esc(auth.email||auth.displayName||"sua conta Google")+'</strong>.</p><button type="button" id="logout">Sair da conta</button>':"";
  show("Duelo de Amigos",account+"<p>"+(linked&&linkedQuiz()?"Você recebeu um desafio! "+(locked?"Toque em Entrar na sala para responder.":"Escreva seu apelido abaixo para responder ao quiz."):linked?"Você recebeu um convite para jogar! "+(locked?"Toque em Entrar na sala.":"Escreva seu apelido abaixo e toque em Entrar na sala."):"Crie um quiz sobre você ou sobre o que quiser. Seus amigos respondem.")+'</p>'+(locked?'<p>Seu nome: <strong>'+esc(saved)+'</strong></p><button type="button" id="editName">Alterar nome</button><div id="renameBox" hidden><label for="newName">Novo nome</label><input id="newName" maxlength="30" autocomplete="off"><button type="button" class="primary" id="saveName">Salvar nome</button></div>':"")+'<div id="namebox"'+(locked?" hidden":"")+'><label for="name">'+(linked?"Seu apelido":"Seu nome")+'</label><input id="name" maxlength="30" autocomplete="off"></div>'+
    '<div id="myrooms"></div>'+
    (last?'<button type="button" class="primary" id="enter">Entrar na sala</button>':"")+(linked?"":'<button type="button" id="create" class="'+(last?"":"primary")+'">Criar sala nova</button>')+
    (showHelp?'<button type="button" id="how">Ajuda desta tela</button>':""));
  if(!saved&&auth&&auth.displayName){
    $("name").value=auth.displayName.split(" ")[0];
  }else{
    $("name").value=saved;
  }
  if(locked){
    on("editName",function(){$("renameBox").hidden=false;$("newName").focus()},"tap");
    on("saveName",rename,"none");
  }
  if(auth){
    on("logout",function(){
      if(twice($("logout"),"Toque de novo para sair da conta")){
        play("exitRoom");
        store.set("sala.inRoom",false);
        store.set("sala.last",null);
        store.set("sala.name",null);
        store.set("sala.rooms",null);
        firebase.auth().signOut();
      }
    },"none");
  }
  if(showHelp)on("how",function(){var n=$("name").value;help("home",function(){home();$("name").value=n})},"openHelp");
  myRooms();
  if(last)on("enter",function(){run(join(last))},"none");
  if(!linked)on("create",function(){if(!nameKey($("name").value))return invalid("name","Escreva seu nome primeiro.");var id=newId();
    run(token().then(function(){return write(id,{host:auth.uid},true)}).then(function(){return join(id,"createRoom")}))},"none");
}
var HELP={
  home:{title:'Ajuda: tela inicial',body:function(){return'<h2>O que é o jogo</h2><p>Um quiz entre amigos. Você cria perguntas e seus amigos respondem. Depois o placar mostra os acertos.</p><h2>Login com Google</h2><p>Você entra com sua conta Google. Não pedimos senha nem criamos conta separada. O e-mail só identifica sua conta; seu nome, suas salas e seus quizzes ficam vinculados a ela.</p><h2>Por que pedir o nome</h2><p>O nome é o apelido que aparece na sala e nos quizzes. Sugerimos o primeiro nome da sua conta Google, mas você pode editar antes de entrar ou criar uma sala.</p><h2>Criar sala ou entrar por convite</h2><p>Criar sala nova começa um grupo seu. Para entrar no grupo de um amigo, abra o link que ele mandar, escreva seu apelido e toque em Entrar na sala.</p><h2>Alterar nome</h2><p>Seu nome fica salvo na sua conta. Para mudar, toque em Alterar nome. Seus quizzes e pontos continuam.</p><h2>Suas salas</h2><p>São as salas em que você participa. Elas ficam vinculadas à sua conta Google para você voltar quando quiser.</p><h2>Sair da conta</h2><p>Você sai da sua conta Google neste celular. Ao entrar de novo com a mesma conta, seu nome, suas salas, seus quizzes e pontos voltam automaticamente.</p>'}},
  lobby:{title:'Ajuda: sala',body:function(){return'<h2>Responder e criar quiz</h2><p>Toque em Responder para jogar o quiz de um amigo. Cada quiz só pode ser respondido uma vez. Toque em Criar um quiz para fazer o seu. O mínimo é de '+perguntas(MIN)+'.</p><h2>Seções e quizzes</h2><p>Os quizzes aparecem em fileiras: Mais populares e Pendentes. Toque em Ver todos os quizzes para ver a lista completa.</p><h2>Placar de acertos</h2><p>Cada resposta certa vale 1 ponto. O placar mostra quantas cada pessoa acertou, do total que respondeu.</p><h2>O card de cada quiz</h2><p>Mostra o nome do quiz, quem fez e quem já respondeu (até 3 nomes). Se você já respondeu, mostra seus acertos. Também tem o botão para compartilhar o link do quiz.</p><h2>Voltar ao início</h2><p>Você sai desta tela, mas continua na sala.</p><h2>Sair da sala de vez</h2><p>Apaga seu nome, seus quizzes e suas respostas nesta sala. Antes de apagar, o jogo pede uma confirmação.</p><h2>O que o dono pode fazer</h2><p>Quem criou a sala pode apagar quizzes, remover jogadores e encerrar a sala. Remover apaga os quizzes e as respostas da pessoa, e ela pode entrar de novo pelo link. Encerrar a sala apaga tudo e não pode ser desfeito.</p><h2>Sua conta Google</h2><p>Você está conectado com sua conta Google. O nome e os quizzes ficam vinculados a ela, então ao entrar de novo em outro aparelho seus dados continuam disponíveis.</p>'}},
  editor:{title:'Ajuda: criar quiz',body:function(){return'<h2>Nome do quiz</h2><p>É obrigatório para publicar. É por ele que os amigos reconhecem o quiz.</p><h2>Pergunta</h2><p>Escreva o que o amigo vai responder. Se faltar inspiração, toque em Me dê uma ideia de pergunta.</p><h2>Tipo de pergunta</h2><p>No menu Tipo de pergunta, escolha entre Com alternativas, Resposta escrita e Verdadeiro ou falso. Ao trocar de tipo, o que você já escreveu é mantido.</p><h2>Com alternativas</h2><p>Escreva de 2 a 4 respostas e marque a certa. Quem joga escolhe tocando nos botões.</p><h2>Mais de uma certa</h2><p>Você pode marcar várias. Quem joga precisa marcar todas as certas, e só elas.</p><h2>Resposta escrita</h2><p>Quem joga digita a resposta. Maiúsculas, acentos e espaços no começo ou no fim não importam. O resto precisa ser igual.</p><h2>Respostas com número</h2><p>Escreva só o número (ex.: 24). Quem responder verá o teclado de números. Vírgula e ponto valem igual, e zeros à esquerda não contam.</p><h2>Verdadeiro ou falso</h2><p>O campo Pergunta vira Afirmação. Escreva uma frase que possa ser verdadeira ou falsa, por exemplo: "Eu já morei em outro país". Depois marque se ela é verdadeira ou falsa. É obrigatório marcar para publicar. Quem joga toca em Verdadeiro ou Falso.</p><h2>Gerar perguntas com IA</h2><p>Toque em Gerar perguntas com IA, escreva o tema, escolha quantas perguntas e quais tipos. O título e as perguntas que estavam no editor são substituídos. Em Gerar com revisão, a IA pode errar, então revise tudo antes de publicar. Em Gerar às cegas, o quiz é publicado direto e você só pode editar depois de responder. Apagar é sempre possível. Os quizzes feitos com IA mostram um rótulo.</p><h2>Guardar e publicar</h2><p>Guardar e ir para a próxima salva a pergunta. Quando terminar, toque em Publicar quiz ou Salvar mudanças.</p><h2>Rascunho</h2><p>O que você digita fica salvo neste celular. Os amigos só veem depois de publicar ou salvar. Ao editar, Descartar mudanças volta ao quiz publicado.</p>'}}
};
function help(topic,returnFn){
  helpFrom=scr;helpBack=returnFn;history.pushState({s:"help"},"");scr="help";
  show(HELP[topic].title,'<div class="help">'+HELP[topic].body()+'</div><button type="button" class="primary" id="backHelp">Entendi, voltar</button>');
  on("backHelp",goBack,"none");
}
function join(id,sound){
  var name=$("name").value.trim(),typed=nameKey(name),r;
  return Promise.resolve().then(function(){
    if(!typed)fail("Escreva seu nome, com letras ou números.","name");
    return get(id);
  }).then(function(x){
    r=x;if(!r)fail("Essa sala não existe. Peça um link novo.");
    return del(id+"/banned/"+auth.uid).catch(function(){});
  }).then(function(){
    return list(id+"/names");
  }).then(function(all){
    var mine=all.filter(function(p){return p.uid===auth.uid})[0];
    if(mine)return mine;
    var conflict=all.filter(function(p){return nameKey(p.name)===typed})[0];
    if(conflict)fail("Já existe alguém com esse apelido nesta sala. Escolha outro apelido.","name");
    return write(id+"/names/"+auth.uid,{uid:auth.uid,name:name},true).then(function(){room=id;return bump()}).then(function(){return{id:auth.uid,name:name}});
  }).then(function(p){
    names=null;room=id;play(sound||"enterRoom");me={key:auth.uid,name:p.name};
    store.set("sala.inRoom",true);
    if(!store.get("sala.name"))store.set("sala.name",p.name);
    store.set("sala.last",id);remember(id,me);
    var wanted=(/sala=([a-z0-9]+)/.exec(location.hash)||[])[1]===id&&linkedQuiz();
    var other=nameKey(me.name)!==typed?"Você já está nesta sala como "+me.name+". Para trocar de nome, saia da sala de vez.":"";
    return token().then(function(){
      lobbyEntry(id);
      if(wanted)return openLinked(wanted,other);
      return lobby().then(function(){if(other)say(other)});
    });
  });
}
function openLinked(quizId,note){
  return load().then(function(){
    var q=quizzes.filter(function(x){return x.id===quizId})[0],msg;
    if(!q)msg="Esse quiz não está mais disponível, mas você pode jogar os outros da sala.";
    else if(q.k===me.key&&!isLocked(q))msg="Este quiz é seu! Compartilhe o link com os amigos.";
    else if(results.some(function(r){return r.quiz===q.id&&r.k===me.key}))msg="Você já respondeu a este quiz! Veja o placar abaixo.";
    else{startAnswer(q);if(note)say(note);return}
    return lobby().then(function(){say(note?note+" "+msg:msg,q?"":"warn")});
  });
}
var host="",live=false,stamp="",names=null,quizzes=[],results=[];
function del(p){return api(p,{method:"DELETE"})}
function bump(){return api(room,{method:"PATCH",body:JSON.stringify({fields:{v:{stringValue:newId()}}})},"?updateMask.fieldPaths=v&currentDocument.exists=true")}
function twice(b,text){
  if(b.dataset.sure)return true;
  var label=b.textContent,aria=b.getAttribute("aria-label");b.dataset.sure=1;b.textContent=text;if(aria)b.setAttribute("aria-label",text);say(text,"warn");
  document.addEventListener("click",function reset(e){
    if(b.contains(e.target)||e.target===$("msg"))return;
    delete b.dataset.sure;b.textContent=label;if(aria)b.setAttribute("aria-label",aria);document.removeEventListener("click",reset,true);
  },true);
  return false;
}
function removeQuiz(id,all){return Promise.all(all.filter(function(r){return r.quiz===id}).map(function(r){return del(room+"/results/"+r.id)})).then(function(){return del(room+"/quizzes/"+id)})}
function load(){return Promise.all([get(room),list(room+"/names"),list(room+"/quizzes"),list(room+"/results")]).then(function(a){
  if(!a[0])fail("Essa sala foi fechada.");stamp=a[0].v||"";host=a[0].host||"";quizzes=a[2];results=a[3];return a[1]})}
function put(id,html){
  var e=$(id);if(!e||e.dataset.h===html)return;
  var f=document.activeElement,k="",v="";
  if(f&&f!==e&&e.contains(f))["id","data-play","data-link","data-edit","data-del","data-kick"].some(function(a){if(!f.hasAttribute(a))return false;k=a;v=f.getAttribute(a);return true});
  else f=null;
  e.dataset.h=html;e.innerHTML=html;
  if(!f)return;
  var t=(k&&Array.prototype.filter.call(e.querySelectorAll("["+k+"]"),function(x){return x.getAttribute(k)===v})[0])||e.querySelector("h2");
  if(!t)return;
  if(t.tagName==="H2")t.tabIndex=-1;
  t.focus({preventScroll:true});
}
function who(q,people){
  var by=Object.create(null),seen=Object.create(null),list=[];
  people.forEach(function(p){by[p.id]=p.name});
  results.forEach(function(r){if(r.quiz!==q.id||seen[r.k])return;seen[r.k]=1;if(r.k in by)list.push(by[r.k])});
  list=list.sort(function(a,b){return a.localeCompare(b,"pt-BR")}).map(esc);
  if(!list.length)return"Ainda ninguém respondeu.";
  if(list.length>3){var rest=list.length-3;return"Respondido por "+list.slice(0,3).join(", ")+" e mais "+rest+(rest===1?" pessoa.":" pessoas.")}
  return"Respondido por "+(list.length>1?list.slice(0,-1).join(", ")+" e "+list[list.length-1]:list[0])+".";
}
function total(q){return results.filter(function(r){return r.quiz===q.id}).length}
var MAX_LOBBY=2;
function sortedQuizzes(){return quizzes.slice().sort(function(a,b){return total(b)-total(a)})}
function isLocked(q){return q.k===me.key&&q.ai==="blind"&&!results.some(function(r){return r.quiz===q.id&&r.k===me.key})}
function aiTag(q){return q.ai?'<span class="tag">'+(q.ai==="blind"?"Gerado por IA às cegas":"Gerado por IA")+"</span>":""}
var STATUS_TAGS={pending:"Pendente",done:'<span aria-hidden="true">✓ </span>Respondido',mine:"Seu quiz"};
function cardButton(action,id,text,name,primary){return'<button type="button"'+(primary?' class="primary"':"")+" data-"+action+'="'+id+'" aria-label="'+text+" "+name+'">'+text+"</button>"}
function quizCard(q,people){
  var t=esc(q.title),mine=q.k===me.key,done=results.filter(function(r){return r.quiz===q.id&&r.k===me.key})[0],locked=isLocked(q),
    status=locked?"pending":mine?"mine":done?"done":"pending",note="",lead="",acts="";
  if(!mine&&me.key===host)acts+=cardButton("del",q.id,"Apagar",t);
  if(locked){note="<p>Responda para liberar a edição.</p>";lead=cardButton("play",q.id,"Responder",t,true);acts+='<button type="button" disabled aria-label="Editar '+t+' (bloqueado)">Editar (bloqueado)</button>'+cardButton("del",q.id,"Apagar",t)}
  else if(mine)acts+=cardButton("edit",q.id,"Editar",t)+cardButton("del",q.id,"Apagar",t);
  else if(done)note="<p>Você já respondeu: "+esc(done.s)+" de "+esc(done.t)+".</p>";
  else lead=cardButton("play",q.id,"Responder",t,true);
  acts+=cardButton("link",q.id,"Compartilhar",t);
  return'<div class="card card-'+status+'"><h3>'+t+'</h3><div class="card-tags"><span class="tag tag-'+status+'">'+STATUS_TAGS[status]+"</span>"+aiTag(q)+"</div><p>Feito por "+(mine?"você":esc(q.name))+".</p><p>"+who(q,people)+"</p>"+note+'<div class="card-footer">'+lead+'<div class="card-actions">'+acts+"</div></div></div>"
}
function quizClick(e,refresh,fromGrid){
  var b=e.target.closest("button");if(!b||busy)return;
  var d=b.dataset;
  if(d.more){play("openEditor");history.pushState({s:"grid"},"");run(quizGrid());return}
  var id=d.play||d.edit||d.del||d.link,q=quizzes.filter(function(x){return x.id===id})[0];if(!q)return;
  if(d.link)shareQuiz(q);
  else if(d.play){play("startQuiz");if(fromGrid){history.replaceState({s:"answer"},"");answer(q)}else startAnswer(q)}
  else if(d.edit){play("openEditor");if(fromGrid){history.replaceState({s:"editor"},"");editor(q)}else openEditor(q)}
  else if(twice(b,"Toque de novo para apagar "+q.title)){play("remove");run(removeQuiz(id,results).then(bump).then(refresh))}
}
function quizGrid(){
  var my=seq;
  return load().then(function(people){
    if(my!==seq)return;
    scr="grid";
    show("Todos os quizzes ("+quizzes.length+")",
      (quizzes.length?'<div class="quiz-grid" id="gridQuizzes">'+sortedQuizzes().map(function(q){return quizCard(q,people)}).join("")+'</div>':"<p>Nenhum quiz na sala ainda.</p>")+
      '<button type="button" class="primary" id="gridBack">Voltar para a sala</button>');
    on("gridBack",goBack,"none");
    if($("gridQuizzes"))$("gridQuizzes").onclick=function(e){quizClick(e,quizGrid,true)};
  });
}
function buildSection(title,list,people){
  return '<section class="netflix-section"><h3 class="section-title">'+title+' ('+list.length+')</h3><div class="carousel">'+
    list.map(function(q){return quizCard(q,people)}).join("")+
    '</div></section>';
}
function buildSections(people){
  var popular=quizzes.filter(function(q){return total(q)>0}).sort(function(a,b){return total(b)-total(a)}).slice(0,5);
  var pending=quizzes.filter(function(q){
    if(q.k===me.key&&!isLocked(q))return false;
    return !results.some(function(r){return r.quiz===q.id&&r.k===me.key});
  }).sort(function(a,b){return total(b)-total(a)});
  var html="";
  if(popular.length)html+=buildSection("Mais populares",popular,people);
  if(pending.length)html+=buildSection("Pendentes",pending,people);
  return html;
}
function paint(people){
  var news=[],joined=false;
  if(names){people.forEach(function(p){if(!names[p.id]){joined=true;news.push(p.name+" entrou na sala.")}});
    for(var k in names)if(!people.some(function(p){return p.id===k}))news.push(names[k]+" saiu da sala.")}
  names={};people.forEach(function(p){names[p.id]=p.name});
  put("people","<h2>Quem está na sala ("+people.length+")</h2><ul>"+people.map(function(p){return"<li>"+esc(p.name)+(p.id===me.key?" (você)":"")+(p.id===host?", criou a sala":"")+(me.key===host&&p.id!==host?'<button type="button" data-kick="'+p.id+'">Remover '+esc(p.name)+"</button>":"")+"</li>"}).join("")+"</ul>");
  put("quizzes",quizzes.length?buildSections(people)+'<button type="button" data-more="1" id="moreQuizzes">Ver todos os quizzes</button>':"");
  put("score","<h2>Placar de acertos</h2><ol>"+people.map(function(p){var n=0,t=0;results.forEach(function(r){if(r.k===p.id){n+=+r.s;t+=+r.t}});return{name:p.name,s:n,t:t}})
    .sort(function(a,b){return b.s-a.s}).map(function(p){return"<li>"+esc(p.name)+": "+p.s+" de "+p.t+".</li>"}).join("")+"</ol>");
  var others=quizzes.filter(function(q){return q.k!==me.key}),pending=others.some(function(q){return!results.some(function(r){return r.quiz===q.id&&r.k===me.key})});
  put("hint",pending?"Toque em Responder nos quizzes abaixo para jogar, ou crie o seu.":
    !quizzes.length?"Ainda não há quizzes prontos. Toque em Criar um quiz para começar ou aguarde um amigo publicar.":
    others.length?"Você já respondeu todos os quizzes! Crie um novo ou aguarde seus amigos.":
    "Por enquanto só há quizzes seus. Aguarde seus amigos publicarem os deles.");
  $("make").className=pending?"":"primary";
  $("share").hidden=me.key!==host&&people.some(function(p){return p.id===host});
  if(news.length)play(joined?"playerJoin":"playerLeft");
  return news.join(" ");
}
function openCloseRoomModal(){
  if(me.key!==host)return;
  var existing=document.getElementById("closeRoomModal");
  if(existing)existing.remove();
  var quizCount=quizzes.length;
  var peopleCount=names?Object.keys(names).length:0;
  var modal=document.createElement("div");
  modal.id="closeRoomModal";
  modal.className="modal-overlay";
  modal.setAttribute("role","dialog");
  modal.setAttribute("aria-modal","true");
  modal.setAttribute("aria-labelledby","closeTitle");
  modal.innerHTML='<div class="modal-box modal-critical">'+
    '<h2 id="closeTitle" tabindex="-1">Encerrar sala permanentemente?</h2>'+
    '<p>Esta ação <strong>não pode ser desfeita</strong>. Você vai apagar:</p>'+
    '<ul>'+
      '<li><strong>'+quizCount+'</strong> '+(quizCount===1?'quiz':'quizzes')+'</li>'+
      '<li><strong>'+peopleCount+'</strong> '+(peopleCount===1?'participante':'participantes')+'</li>'+
      '<li>A sala de código <code>'+esc(room)+'</code></li>'+
    '</ul>'+
    '<label for="closeConfirmInput">Para confirmar, digite <strong>ENCERRAR</strong>:</label>'+
    '<input id="closeConfirmInput" type="text" autocomplete="off" autocapitalize="characters" maxlength="20">'+
    '<label class="check" for="closeUnderstand">'+
      '<input type="checkbox" id="closeUnderstand"> '+
      'Entendo que esta ação é permanente e não pode ser desfeita.'+
    '</label>'+
    '<button type="button" class="primary danger" id="closeConfirmBtn" disabled>Excluir sala definitivamente</button>'+
    '<button type="button" id="closeCancelBtn">Cancelar</button>'+
  '</div>';
  document.body.appendChild(modal);
  var input=document.getElementById("closeConfirmInput");
  var checkbox=document.getElementById("closeUnderstand");
  var confirmBtn=document.getElementById("closeConfirmBtn");
  var cancelBtn=document.getElementById("closeCancelBtn");
  function updateBtn(){
    confirmBtn.disabled=!(input.value.trim().toUpperCase()==="ENCERRAR"&&checkbox.checked);
  }
  input.addEventListener("input",updateBtn);
  checkbox.addEventListener("change",updateBtn);
  cancelBtn.addEventListener("click",function(){
    play("back");
    modal.remove();
    var closeBtn=document.getElementById("closeRoom");
    if(closeBtn)closeBtn.focus();
  });
  confirmBtn.addEventListener("click",function(){
    if(busy||confirmBtn.disabled)return;
    play("remove");
    busy=true;
    confirmBtn.disabled=true;
    confirmBtn.textContent="Encerrando...";
    confirmBtn.setAttribute("aria-busy","true");
    cancelBtn.disabled=true;
    input.disabled=true;
    doCloseRoom().then(function(){
      busy=false;
    },function(e){
      busy=false;
      var m=document.getElementById("closeRoomModal");
      if(m)m.remove();
      say(e.friendly||"Não deu certo encerrar a sala. Tente de novo.","bad");
    });
  });
  modal.addEventListener("keydown",function(e){
    if(e.key==="Escape")cancelBtn.click();
  });
  setTimeout(function(){input.focus()},100);
}
function doCloseRoom(){
  return Promise.all([
    list(room+"/names"),
    list(room+"/quizzes"),
    list(room+"/results"),
    list(room+"/banned")
  ]).then(function(all){
    var tasks=[];
    all[0].forEach(function(p){tasks.push(function(){return del(room+"/names/"+p.id)})});
    all[1].forEach(function(q){tasks.push(function(){return del(room+"/quizzes/"+q.id)})});
    all[2].forEach(function(r){tasks.push(function(){return del(room+"/results/"+r.id)})});
    all[3].forEach(function(b){tasks.push(function(){return del(room+"/banned/"+b.id)})});
    var promise=Promise.resolve();
    for(var i=0;i<tasks.length;i+=20){
      (function(chunk){
        promise=promise.then(function(){return Promise.all(chunk.map(function(fn){return fn()}))});
      })(tasks.slice(i,i+20));
    }
    return promise;
  }).then(function(){
    var modal=document.getElementById("closeRoomModal");
    if(modal)modal.remove();
    return del(room);
  }).then(function(){
    live=false;
    names=null;
    var r=room;
    store.set("sala.last",null);
    store.set("sala.rooms",(store.get("sala.rooms")||[]).filter(function(x){return x.id!==r}));
    syncProfile();
    return toHome(function(){play("exitRoom");say("Sala encerrada com sucesso.","good","none")});
  });
}
function lobby(){
  var my=seq;
  return load().then(function(people){
    if(my!==seq)return;
    scr="lobby";
    show("Sala de amigos",'<p>Você entrou como <strong>'+esc(me.name)+"</strong>."+"</p>"+
      '<p id="hint"></p><div id="quizzes"></div><button type="button" id="make">Criar um quiz</button><button type="button" id="share">Convidar amigos</button><div id="score"></div><div id="people"></div>'+
      '<button type="button" id="how">Ajuda desta tela</button><button type="button" id="exit">Voltar ao início</button><button type="button" id="leave">Sair da sala de vez</button>'+
      (me.key===host?'<hr class="danger-sep"><p class="danger-note">Zona de perigo</p><button type="button" id="closeRoom" class="danger">Encerrar sala</button>':'')+
      '<div id="confirm"></div><p>Sair apaga seu nome, seus quizzes e seus acertos nesta sala.</p>');
    var news=paint(people);if(news)say(news);live=true;
    on("make",function(){openEditor()},"openEditor");on("how",function(){help("lobby",function(){run(lobby())})},"openHelp");on("exit",goBack,"none");
    on("share",function(){var url=location.href;play("share");if(navigator.share)navigator.share({text:"Entre na minha sala do Duelo de Amigos: "+url}).catch(function(){});
      else if(navigator.clipboard)navigator.clipboard.writeText(url).then(function(){say("Link copiado.","good","none")});else say(url)},"none");
    on("leave",function(){
      $("confirm").innerHTML='<div class="card"><h2 tabindex="-1" id="confirmTitle">Sair e apagar tudo?</h2><p>Isso apaga seu nome, seus quizzes e os pontos deles nesta sala. Não dá para desfazer.</p><button type="button" class="primary" id="stay">Não, ficar na sala</button><button type="button" id="confirmLeave">Sim, apagar e sair</button></div>';
      on("stay",function(){$("confirm").innerHTML="";$("leave").focus()},"back");
      on("confirmLeave",function(){run(leave())},"tap");
      $("confirmTitle").focus();
    },"warn");
    if(me.key===host)on("closeRoom",openCloseRoomModal,"tap");
    $("people").onclick=function(e){var b=e.target.closest("button");if(!b||busy)return;var k=b.dataset.kick,n=names[k];
      if(twice(b,"Toque de novo para remover "+n)){play("remove");run(kick(k).then(lobby))}};
    $("quizzes").onclick=function(e){quizClick(e,lobby,false)};
  });
}
function wipe(k){
  return load().then(function(){
    var ids=quizzes.filter(function(q){return q.k===k}).map(function(q){return q.id});
    return Promise.all(results.filter(function(r){return r.k===k&&ids.indexOf(r.quiz)<0}).map(function(r){return del(room+"/results/"+r.id)}))
      .then(function(){return Promise.all(ids.map(function(id){return removeQuiz(id,results)}))});
  });
}
function kick(k){
  return get(room+"/names/"+k).then(function(p){if(!p)return;
    return wipe(k).then(function(){return del(room+"/names/"+k)}).then(bump)});
}
function leave(){
  return wipe(me.key).then(bump)
  .then(function(){return del(room+"/names/"+me.key)})
  .then(function(){return list(room+"/names")}).then(function(left){
    if(!left.length)return del(room);
    if(host===me.key){
      var next=left.slice().sort(function(a,b){return a.name.localeCompare(b.name,"pt-BR")})[0];
      return api(room,{method:"PATCH",body:JSON.stringify({fields:{host:{stringValue:next.uid},v:{stringValue:newId()}}})},"?updateMask.fieldPaths=host&updateMask.fieldPaths=v&currentDocument.exists=true");
    }
  }).then(function(){
    store.set("sala.last",null);names=null;forget(room,me.key);return toHome(function(){play("exitRoom");say("Você saiu da sala.","good","none")})});
}
setInterval(function(){
  if(!live||busy||document.hidden)return;
  get(room).then(function(r){
    if(!live)return;
    if(!r){store.set("sala.last",null);forget(room,me.key);toHome(function(){say("Essa sala foi fechada.","warn","roomLost")});return}
    if((r.v||"")===stamp)return;
    return load().then(function(people){if(!live)return;if(!people.some(function(p){return p.id===me.key&&p.uid===auth.uid})){forget(room,me.key);toHome(function(){say("Você não está mais nesta sala.","warn","roomLost")});return}var news=paint(people);if(news)say(news)});
  }).catch(function(){});
},6000);
var AI_TYPES=[{id:"choice",label:"Múltipla escolha (apenas uma resposta correta)"},{id:"selection",label:"Múltipla seleção (mais de uma resposta correta)"},{id:"text",label:"Resposta digitada (texto ou número livre)"},{id:"truefalse",label:"Verdadeiro ou falso (afirmação)"}];
function isTF(x){return x.o.length===2&&x.o[0]==="Verdadeiro"&&x.o[1]==="Falso"&&x.a.length===1}
function aiClean(x){
  if(!x||typeof x.title!=="string"||!Array.isArray(x.questions)||!x.questions.length)return null;
  var title=x.title.trim().slice(0,60),out=[];
  if(!title)return null;
  for(var k=0;k<x.questions.length;k++){
    var p=x.questions[k];
    if(p&&p.kind==="truefalse"){
      var s=typeof p.q==="string"?p.q.trim().slice(0,160):"";
      if(!s||typeof p.v!=="boolean")return null;
      out.push({q:s,o:["Verdadeiro","Falso"],a:[p.v?0:1]});continue;
    }
    if(!p||typeof p.q!=="string"||!Array.isArray(p.o)||!Array.isArray(p.a))return null;
    var q=p.q.trim().slice(0,160),o=p.o.map(function(v){return String(v).trim().slice(0,80)}),a=p.a;
    if(!q||o.length<1||o.length>4||o.some(function(v){return!v}))return null;
    if(!a.length||a.some(function(v,i){return v!==Math.floor(v)||v<0||v>=o.length||a.indexOf(v)!==i}))return null;
    if(o.length===1?a.length!==1||a[0]!==0:a.length>=o.length)return null;
    out.push({q:q,o:o,a:a.slice().sort(function(m,n){return m-n})});
  }
  return{title:title,q:out};
}
function wipOf(x,i){var t=x.o.length===1,f=isTF(x);return{i:i,q:x.q,type:t?"text":f?"truefalse":"choice",o:t?["","","",""]:[0,1,2,3].map(function(n){return x.o[n]||""}),t:t?x.o[0]:"",a:t?[]:x.a.slice(),v:f?x.a[0]:null}}
function editor(quiz){
  scr="editor";
  var slot="sala.draft."+room+me.key+(quiz?quiz.id:""),d=store.get(slot)||(quiz?{title:quiz.title,q:JSON.parse(quiz.q)}:{title:"",q:[]});
  var i=d.wip&&d.wip.i>=0&&d.wip.i<=d.q.length?d.wip.i:(quiz?0:d.q.length),type,right,tfv=null;
  function keep(){store.set(slot,d)}
  function snap(){var o=[];for(var n=0;n<4;n++)o.push($("o"+n).value);return{i:i,q:$("q").value,type:type,o:o,t:$("t").value,a:right.slice(),v:tfv}}
  function hold(){if(!$("q")||!$("t"))return;d.wip=snap();keep()}
  function stash(){
    if(!$("q")||!$("t"))return;
    if(!take(true))hold();
  }
  teardown=function(){stash();if(quiz&&JSON.stringify(d)===JSON.stringify({title:quiz.title,q:JSON.parse(quiz.q)}))store.set(slot,null)};
  function draw(){
    var w=d.wip&&d.wip.i===i?d.wip:null,x=d.q[i]||{q:"",o:[],a:[]},qv,ov=[],tv,n;
    if(w){type=w.type==="text"||w.type==="truefalse"?w.type:"choice";tfv=w.v===0||w.v===1?w.v:null;right=(w.a||[]).slice();qv=w.q||"";for(n=0;n<4;n++)ov[n]=(w.o&&w.o[n])||"";tv=w.t||""}
    else{type=x.o.length===1?"text":isTF(x)?"truefalse":"choice";tfv=type==="truefalse"?x.a[0]:null;right=x.a.slice();qv=x.q;for(n=0;n<4;n++)ov[n]=type!=="text"&&x.o[n]||"";tv=type==="text"?x.o[0]:""}
    var h='<label for="title">Nome do quiz</label><input id="title" maxlength="60" value="'+esc(d.title)+'"><button type="button" id="ai">Gerar perguntas com IA</button><label for="q" id="qlabel">Pergunta</label><p id="q-hint" hidden>Escreva uma frase que possa ser verdadeira ou falsa. Por exemplo: &quot;Eu já morei em outro país&quot;.</p><input id="q" maxlength="160" value="'+esc(qv)+'"><button type="button" id="idea">Me dê uma ideia de pergunta</button>'+
      '<h2>Como o amigo vai responder?</h2><label for="type">Tipo de pergunta</label><select id="type"><option value="choice">Com alternativas</option><option value="text">Resposta escrita</option><option value="truefalse">Verdadeiro ou falso</option></select>'+
      '<div id="choice"><p>Escreva de 2 a 4 respostas. Depois toque no botão da resposta certa.</p>';
    for(n=0;n<4;n++)h+='<label for="o'+n+'">Resposta '+(n+1)+(n>1?" (se quiser)":"")+'</label><input id="o'+n+'" maxlength="80" value="'+esc(ov[n])+'"><button type="button" id="c'+n+'"></button>';
    h+='</div><div id="text"><p id="t-hint">O amigo vai digitar a resposta. Prefira palavras únicas ou números (ex.: &quot;Azul&quot; ou &quot;1998&quot;). Só o que você escrever aqui vale. Letras maiúsculas e acentos não importam. Se a resposta for um número, escreva só o número (ex.: 24, e não &quot;24 horas&quot;), porque quem responder verá o teclado de números.</p><label for="t">Resposta certa</label><input id="t" aria-describedby="t-hint" maxlength="80" value="'+esc(tv)+'"></div>'+
      '<div id="tf"><fieldset aria-describedby="tf-hint"><legend>Qual é a resposta certa?</legend><p id="tf-hint">Marque se a afirmação que você escreveu é verdadeira ou falsa.</p>'+
      '<label class="check" for="tf0"><input type="radio" name="tfv" id="tf0" value="0"'+(tfv===0?" checked":"")+'>A afirmação é verdadeira</label>'+
      '<label class="check" for="tf1"><input type="radio" name="tfv" id="tf1" value="1"'+(tfv===1?" checked":"")+'>A afirmação é falsa</label></fieldset></div>'+
      '<button type="button" class="primary" id="add">Guardar e ir para a próxima</button><button type="button" id="publish">'+(quiz?"Salvar mudanças":"Publicar quiz")+"</button>"+
      (i>0?'<button type="button" id="prev">Pergunta anterior</button>':"")+(i<d.q.length?'<button type="button" id="drop">Apagar esta pergunta</button>':"")+(quiz?'<button type="button" id="discard">Descartar mudanças</button>':"")+'<button type="button" id="how">Ajuda desta tela</button><button type="button" id="cancel">Voltar para a sala</button>';
    show("Pergunta "+(i+1),h);mark();
    $("title").oninput=function(){d.title=this.value;keep()};
    on("ai",aiScreen,"idea");
    ["q","o0","o1","o2","o3","t"].forEach(function(id){$(id).oninput=hold});
    if(quiz)on("discard",function(){if(twice($("discard"),"Toque de novo para descartar")){play("remove");teardown=null;store.set(slot,null);goBack()}},"none");
    on("idea",function(){var n;do{n=Math.floor(Math.random()*IDEAS.length)}while(n===lastIdea);lastIdea=n;
      $("q").value=IDEAS[n];$("q").removeAttribute("aria-invalid");$("q").focus();hold();say("Pergunta sugerida: "+IDEAS[n])},"idea");
    var TYPE_SAY={choice:"Com alternativas.",text:"Resposta escrita.",truefalse:"Verdadeiro ou falso."};
    $("type").onchange=function(){
      if(busy||!TYPE_SAY[this.value]){this.value=type;return}
      play("option");type=this.value;mark();hold();say(TYPE_SAY[type]);
    };
    [0,1].forEach(function(n){$("tf"+n).onchange=function(){tfv=n;play("check");hold()}});
    [0,1,2,3].forEach(function(n){on("c"+n,function(){var p=right.indexOf(n);if(p<0)right.push(n);else right.splice(p,1);play(p<0?"check":"uncheck");mark();hold();say($("c"+n).textContent)},"none")});
    on("add",function(){if(take()){i++;draw();say("Pergunta guardada.","good","save")}},"none");
    if($("prev"))on("prev",function(){if($("q").value.trim()&&!take())return;play("prev");i--;draw()},"none");
    if($("drop"))on("drop",function(){if(twice($("drop"),"Toque de novo para apagar a pergunta")){play("remove");d.q.splice(i,1);delete d.wip;if(!d.q.length)delete d.ai;keep();draw()}},"none");
    on("how",function(){hold();help("editor",function(){editor(quiz)})},"openHelp");
    on("cancel",goBack,"none");
    on("publish",function(){
      if($("q").value.trim()&&!take())return;
      if(d.q.length<MIN)return say("Faça pelo menos "+perguntas(MIN)+". Você tem "+d.q.length+".","warn");
      if(!d.title.trim())return invalid("title","Dê um nome ao quiz.");
      if(JSON.stringify(d.q).length>100000)return say("Quiz grande demais. Apague algumas perguntas.","warn");
      var payload={k:me.key,name:me.name,title:d.title.trim(),q:JSON.stringify(d.q),ai:d.ai||(quiz&&quiz.ai)||""};
      run(write(room+"/quizzes/"+(quiz?quiz.id:newId()),payload,!quiz).then(function(){store.set(slot,null);return bump()}).then(function(){
        return popTo(function(){return lobby().then(function(){play("publish")})},"lobby")}));
    },"none");
  }
  function mark(){
    var tf=type==="truefalse";
    $("choice").hidden=type!=="choice";$("text").hidden=type!=="text";$("tf").hidden=!tf;
    $("type").value=type;
    $("qlabel").textContent=tf?"Afirmação":"Pergunta";$("q-hint").hidden=!tf;
    if(tf)$("q").setAttribute("aria-describedby","q-hint");else $("q").removeAttribute("aria-describedby");
    for(var n=0;n<4;n++){var y=right.indexOf(n)>=0;$("c"+n).textContent=y?"✓ Resposta "+(n+1)+" é a certa":"Marcar resposta "+(n+1)+" como certa";$("c"+n).className=y?"primary":"";$("c"+n).setAttribute("aria-pressed",String(y))}
  }
  function take(silent){
    var q=$("q").value.trim(),o=[],a=[],bad=-1;
    if(type==="truefalse"){if(tfv===0||tfv===1){o=["Verdadeiro","Falso"];a=[tfv]}}
    else if(type==="text"){var t=$("t").value.trim();if(t){o=[t];a=[0]}}
    else for(var n=0;n<4;n++){var v=$("o"+n).value.trim(),y=right.indexOf(n)>=0;if(v){if(y)a.push(o.length);o.push(v)}else if(y&&bad<0)bad=n}
    var err=!q?(type==="truefalse"?"Escreva a afirmação.":"Escreva a pergunta."):type==="truefalse"?(o.length?"":"Marque se a afirmação é verdadeira ou falsa."):type==="text"?(o.length?"":"Escreva a resposta certa."):o.length<2?"Escreva pelo menos 2 respostas.":bad>=0?"Você marcou uma resposta vazia.":a.length?"":"Marque a resposta certa.";
    if(err){
      if(silent)return false;
      var field=!q?"q":type==="truefalse"?"tf0":type==="text"?"t":o.length<2?"o"+[0,1,2,3].filter(function(n){return!$("o"+n).value.trim()})[0]:bad>=0?"o"+bad:"c0";
      invalid(field,err);return false}
    delete d.wip;d.q[i]={q:q,o:o,a:a};keep();return true;
  }
  function aiScreen(){
    hold();
    var had=!!(d.title.trim()||d.q.length||(d.wip&&d.wip.q&&d.wip.q.trim())),active=true,sure=false,ctl=null,timer=0;
    helpFrom=scr;
    helpBack=function(){active=false;clearTimeout(timer);if(ctl)ctl.abort();editor(quiz)};
    history.pushState({s:"help"},"");scr="help";
    show("Gerar perguntas com IA",
      "<p>Escolha o assunto e a IA monta o quiz.</p><p><strong>Com revisão:</strong> você vê e ajusta perguntas e respostas antes de publicar.</p>"+(quiz?"":"<p><strong>Às cegas:</strong> o quiz é publicado direto, sem você ver nada. A edição só libera depois que você responder.</p>")+
      (had?"<p><strong>Atenção:</strong> o título e as perguntas que estão no editor serão substituídos se você gerar com revisão.</p>":"")+
      '<p id="ai-topic-h">Exemplos: Guerra Fria, Filmes dos anos 2000.</p><label for="aiTopic">Tema do quiz</label><input id="aiTopic" maxlength="80" autocomplete="off" aria-describedby="ai-topic-h">'+
      '<label for="aiCount">Quantidade de perguntas (de 1 a '+MAX_AI_QUESTIONS+')</label><input id="aiCount" type="number" inputmode="numeric" min="1" max="'+MAX_AI_QUESTIONS+'" value="5">'+
      '<fieldset><legend>Tipos de pergunta permitidos</legend><p id="ai-types-h">Marque pelo menos um.</p>'+
      AI_TYPES.map(function(t,k){return'<label class="check" for="ty'+k+'"><input type="checkbox" id="ty'+k+'" checked>'+t.label+"</label>"}).join("")+"</fieldset>"+
      '<button type="button" class="primary" id="aiGo">Gerar com revisão</button>'+(quiz?"":'<button type="button" id="aiBlind">Gerar às cegas</button>')+'<button type="button" id="aiBack">Voltar ao editor</button>');
    on("aiBack",goBack,"none");
    function generate(blind){
      var topic=$("aiTopic").value.trim().replace(/\s+/g," "),raw=$("aiCount").value.trim(),n=+raw,
        types=AI_TYPES.filter(function(t,k){return $("ty"+k).checked}).map(function(t){return t.id}),b=$(blind?"aiBlind":"aiGo");
      if(!topic)return invalid("aiTopic","Escreva o tema do quiz.");
      if(!/^\d+$/.test(raw)||n<1||n>MAX_AI_QUESTIONS)return invalid("aiCount","Escolha de 1 a "+MAX_AI_QUESTIONS+" perguntas.");
      if(!types.length)return invalid("ty0","Marque pelo menos um tipo de pergunta.");
      if(!blind&&had&&!sure){sure=true;b.textContent="Toque de novo para substituir o quiz atual";return say("Isso apaga o título e as perguntas do editor. Toque em Gerar de novo para confirmar.","warn")}
      function lock(y){["aiGo","aiBlind"].forEach(function(id){if($(id))$(id).disabled=y})}
      function restore(){var g=$(blind?"aiBlind":"aiGo");if(!g)return;lock(false);g.removeAttribute("aria-busy");g.textContent=blind?"Gerar às cegas":sure?"Toque de novo para substituir o quiz atual":"Gerar com revisão";g.focus()}
      lock(true);b.setAttribute("aria-busy","true");b.textContent="Gerando perguntas…";
      var MAX_TRIES=4;
      function request(attempt){
        ctl=window.AbortController?new AbortController():null;
        clearTimeout(timer);timer=setTimeout(function(){if(ctl)ctl.abort()},25000);
        return fetch("/.netlify/functions/generate-quiz",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({topic:topic,count:n,allowedTypes:types}),signal:ctl?ctl.signal:undefined})
          .then(function(r){return r.text().then(function(t){
            var j=null;try{j=JSON.parse(t)}catch(e){}
            if(!r.ok){
              var busyAi=[429,502,503,504,529].indexOf(r.status)>=0||/sobrecarreg/i.test((j&&j.error)||"");
              if(busyAi&&attempt<MAX_TRIES&&active){
                clearTimeout(timer);b.textContent="IA ocupada. Tentativa "+(attempt+1)+" de "+MAX_TRIES+"…";say(b.textContent);
                return new Promise(function(res){setTimeout(res,attempt*3000)}).then(function(){return active?request(attempt+1):null});
              }
              fail((j&&j.error)||(r.status===404?"A geração com IA não está disponível neste endereço.":"Não deu certo gerar o quiz. Tente de novo."));
            }
            var c=aiClean(j);if(!c)fail("A IA devolveu um quiz com defeito. Tente de novo.");
            return c})});
      }
      var job=request(1)
        .then(function(c){
          clearTimeout(timer);if(!active)return;
          if(blind)return write(room+"/quizzes/"+newId(),{k:me.key,name:me.name,title:c.title,q:JSON.stringify(c.q),ai:"blind"},true).then(bump).then(function(){
            teardown=null;
            return popTo(function(){return lobby().then(function(){say("Quiz publicado às cegas com "+perguntas(c.q.length)+". Responda para liberar a edição.","good","publish")})},"lobby")});
          store.set(slot,{title:c.title,q:c.q,wip:wipOf(c.q[0],0),ai:"review"});
          helpBack=function(){editor(quiz);say("Quiz gerado com "+perguntas(c.q.length)+". Revise cada pergunta antes de publicar.","good","idea")};
          goBack();
        }).catch(function(e){
          clearTimeout(timer);if(!active)return;restore();
          if(e&&e.name==="AbortError")fail("A IA demorou demais. Tente de novo.");
          throw e;
        });
      run(job);say("Gerando as perguntas. Isso pode levar alguns segundos…");
    }
    on("aiGo",function(){generate(false)},"tap");
    if($("aiBlind"))on("aiBlind",function(){generate(true)},"tap");
  }
  draw();
}
function answer(quiz){
  scr="answer";
  var qs=JSON.parse(quiz.q),slot="sala.play."+room+quiz.id+me.key,p=store.get(slot)||{i:0,s:0};
  function draw(){
    if(p.i>=qs.length)return finish();
    var x=qs[p.i],text=x.o.length===1,expected=text?x.o[0].trim():"",inputMode=/^\d+$/.test(expected)?"numeric":/^\d+[.,]\d+$/.test(expected)?"decimal":"";
    show("Pergunta "+(p.i+1)+" de "+qs.length,'<h2 id="q-title">'+esc(x.q)+"</h2>"+(text?'<label for="typed">Sua resposta'+(inputMode?" (número)":"")+'</label><input id="typed" type="text" maxlength="80" autocomplete="off" aria-describedby="q-title"'+(inputMode?' inputmode="'+inputMode+'"':"")+'>':
      "<p>"+(isTF(x)?"Toque em Verdadeiro ou Falso.":x.a.length>1?"Toque em todas as certas.":"Toque em uma resposta.")+"</p>"+'<div role="group" aria-labelledby="q-title">'+x.o.map(function(o,i){return'<button type="button" data-o="'+i+'" aria-pressed="false">'+esc(o)+"</button>"}).join("")+"</div>")+
      '<button type="button" class="primary" id="ok">Confirmar resposta</button><button type="button" id="stop">Voltar para a sala</button>');
    on("stop",goBack,"none");
    var sel=[],opts=document.querySelectorAll("[data-o]");
    Array.prototype.forEach.call(opts,function(b){b.onclick=function(){var n=+b.dataset.o,p=sel.indexOf(n);
      if(p>=0)sel.splice(p,1);else if(x.a.length>1)sel.push(n);else sel=[n];
      Array.prototype.forEach.call(opts,function(e){var y=sel.indexOf(+e.dataset.o)>=0;e.textContent=(y?"✓ Marcada: ":"")+x.o[e.dataset.o];e.className=y?"primary":"";e.setAttribute("aria-pressed",String(y))});
      play(sel.indexOf(n)>=0?"check":"uncheck");say((sel.indexOf(n)>=0?"Marcada: ":"Desmarcada: ")+x.o[n])}});
    on("ok",function(){
      var typed=text?canonical($("typed").value,!!inputMode):"";
      if(text?!typed:!sel.length)return text?invalid("typed","Escolha ou escreva uma resposta."):say("Escolha ou escreva uma resposta.","warn");
      var right=text?typed===canonical(x.o[0],!!inputMode):sel.length===x.a.length&&sel.every(function(i){return x.a.indexOf(i)>=0});
      p.i++;if(right)p.s++;store.set(slot,p);play(right?"correct":"wrong");
      var result=right?"Você acertou!":"Não foi dessa vez. Resposta certa: "+x.a.map(function(i){return x.o[i]}).join(" e ")+".";
      show(right?"Acertou!":"Errou",'<p>'+esc(result)+'</p><button type="button" class="primary" id="next">Continuar</button>');
      on("next",draw,"next");
    },"none");
  }
  function finish(){
    run(write(room+"/results/"+quiz.id+"_"+me.key,{quiz:quiz.id,k:me.key,s:p.s,t:qs.length},true).catch(function(e){if(e.status===409)return;if(e.status!==403)throw e;if(quiz.k===me.key)fail("O banco recusou salvar sua resposta. Confira as regras do Firestore.")})
      .then(bump).then(function(){return popTo(function(){return lobby().then(function(){say("Você acertou "+p.s+" de "+qs.length+".","good","victory")})},"lobby")}));
  }
  draw();
}
var size=store.get("sala.size")||1.15;
function font(d,tell){size=Math.round(Math.min(1.75,Math.max(1,size+d))*100)/100;document.documentElement.style.setProperty("--size",size+"rem");store.set("sala.size",size);
  var less=$("less"),more=$("more"),had=document.activeElement;less.disabled=size<=1;more.disabled=size>=1.75;
  if(had&&had.disabled&&(had===less||had===more))(had===less?more:less).focus();
  if(tell){play(d>0?"bigger":"smaller");say("Tamanho da letra: "+Math.round(size*100)+"%")}}
$("msg").onclick=function(){play("dismiss");this.textContent=""};
$("less").onclick=function(){font(-.2,true)};$("more").onclick=function(){font(.2,true)};
$("view").addEventListener("input",function(e){e.target.removeAttribute("aria-invalid")});
function start(){
  var id=(/sala=([a-z0-9]+)/.exec(location.hash)||[])[1]||(store.get("sala.inRoom")&&store.get("sala.last"));
  if(!id||!auth||!$("name").value)return;
  run(whenDenied(list(id+"/names"),[]).then(function(a){if(a.some(function(p){return p.uid===auth.uid}))return join(id)}));
}
addEventListener("hashchange",function(){
  if(history.state&&history.state.s)return;
  history.replaceState({s:"home"},"");
  seq++;
  if(auth){home();start()}else{loginScreen()}
});
history.replaceState({s:"home"},"");
(function(){var l=store.get("sala.last"),n=store.get("sala.name");if(!store.get("sala.rooms")&&l&&n&&nameKey(n))store.set("sala.rooms",[{id:l,key:nameKey(n),name:n}])})();
font(0);
loadingScreen();
firebase.auth().onAuthStateChanged(function(user){
  if(user){
    auth={uid:user.uid,email:user.email||"",displayName:user.displayName||""};
    loadProfile().catch(function(){}).then(function(){
      if(!auth||auth.uid!==user.uid)return;
      home();
      start();
    });
  }else{
    auth=null;
    loginScreen();
  }
});
})();