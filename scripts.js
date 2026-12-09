(function(){
"use strict";
var $=function(id){return document.getElementById(id)};
var BULAN=["Januari","Februari","Maret","April","Mei","Juni","Juli","Agustus","September","Oktober","November","Desember"];
var UNITS=["pcs","set","unit","pack","box","roll","lembar","meter","kg"];
var KEY="wooil-penawaran-v1";

function esc(s){return String(s==null?"":s).replace(/[&<>"']/g,function(c){return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]})}
function todayISO(){var d=new Date();return d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0")}
function uid(){return "i"+Date.now().toString(36)+Math.random().toString(36).slice(2,6)}
function num(v){v=+v;if(!isFinite(v)||v<0)return 0;return Math.min(v,9e15)}
function fmtNum(v){v=Math.round(num(v));return v?String(v).replace(/\B(?=(\d{3})+(?!\d))/g,"."):""}
function rp(n){return "Rp"+Math.round(num(n)).toString().replace(/\B(?=(\d{3})+(?!\d))/g,".")}
function tglIndo(iso){var p=(iso||"").split("-");if(p.length!==3)return "";return parseInt(p[2],10)+" "+BULAN[parseInt(p[1],10)-1]+" "+p[0]}

var SAT=["","satu","dua","tiga","empat","lima","enam","tujuh","delapan","sembilan","sepuluh","sebelas"];
function tb(n){
  if(!(n>=0))return "";
  n=Math.floor(n);
  if(n<12)return SAT[n];
  if(n<20)return tb(n-10)+" belas";
  if(n<100)return tb(Math.floor(n/10))+" puluh"+(n%10?" "+tb(n%10):"");
  if(n<200)return "seratus"+(n%100?" "+tb(n%100):"");
  if(n<1e3)return tb(Math.floor(n/100))+" ratus"+(n%100?" "+tb(n%100):"");
  if(n<2e3)return "seribu"+(n%1e3?" "+tb(n%1e3):"");
  if(n<1e6)return tb(Math.floor(n/1e3))+" ribu"+(n%1e3?" "+tb(n%1e3):"");
  if(n<1e9)return tb(Math.floor(n/1e6))+" juta"+(n%1e6?" "+tb(n%1e6):"");
  if(n<1e12)return tb(Math.floor(n/1e9))+" miliar"+(n%1e9?" "+tb(n%1e9):"");
  return tb(Math.floor(n/1e12))+" triliun"+(n%1e12?" "+tb(n%1e12):"");
}
function terbilang(n){n=Math.round(num(n));if(n>=1e15)return "(nilai terlalu besar)";if(n<=0)return "nol rupiah";var t=tb(n);return t.charAt(0).toUpperCase()+t.slice(1)+" rupiah"}

/* ---------- penyimpanan ---------- */
var DEFAULT_TO=[{id:"t1",nama:"PT. SINAR JAYA INTI MULYA ( SAMPIT)",alamat:"Komp.CBD Pluit Blok.E-8 N Jl.Pluit Selatan Raya\nNo.1 Jakarta Utara – 14440",attn:"Bu Mega"}];
var store={recipients:DEFAULT_TO.slice(),history:[]};
function blank(){
  return {id:uid(),toId:(store.recipients[0]||{}).id||"",kota:"Tangerang",tgl:todayISO(),showNo:false,nomor:"",
    salam:"Dengan Hormat",pembuka:"Bersama surat ini kami mengajukan penawaran harga sebagai berikut:",
    items:[{id:uid(),nama:"",qty:1,unit:"pcs",harga:0}],ppn:false,ppnRate:11,terb:false,
    penutup:"Demikian pemberitahuan penawaran harga tersebut kami sampaikan\nAtas kerjasama nya kami ucapkan terimakasih.",
    showStamp:true,margin:3,imgW:140};
}
var warned=false;
function warnFull(){if(warned)return;warned=true;alert("Penyimpanan perangkat penuh. Hapus riwayat lama atau pakai gambar yang lebih kecil.")}
function load(){
  try{
    var r=localStorage.getItem(KEY);
    if(r){
      var o=JSON.parse(r);
      for(var k in o){if(k!=="logo"&&k!=="stamp"&&k!=="sign"&&k!=="co")store[k]=o[k]}
    }
  }catch(e){}
}
function persist(){try{localStorage.setItem(KEY,JSON.stringify(store))}catch(e){warnFull()}}
load();
var S=(store.draft&&store.draft.items)?store.draft:blank();
var dT;function saveDraft(){store.draft=S;clearTimeout(dT);dT=setTimeout(persist,500)}
window.addEventListener("pagehide",function(){store.draft=S;clearTimeout(dT);persist()});
document.addEventListener("visibilitychange",function(){if(document.hidden){store.draft=S;clearTimeout(dT);persist()}});

/* ---------- hitung ---------- */
function calc(){
  var sub=0;S.items.forEach(function(it){sub+=num(it.qty)*num(it.harga)});
  var pp=S.ppn?sub*(+S.ppnRate||0)/100:0;
  return {sub:sub,ppn:pp,total:sub+pp};
}

/* ---------- pratinjau ---------- */
var PAGE_WIDTH=210*96/25.4;
var PAGE_HEIGHT=297*96/25.4;
var rT;function renderSheet(){clearTimeout(rT);rT=setTimeout(renderSheetNow,120)}
function renderSheetNow(){
  var to=store.recipients.filter(function(r){return r.id===S.toId})[0];
  var c=calc();
  var h='<div class="kop"><img class="kop-image" src="'+window.WOOIL_ASSETS.kop+'" alt="Kop surat PT Woo Il Indonesia"></div>';
  h+='<div class="meta"><div class="to"><div><b>Kepada :</b></div>';
  if(to){h+='<div><b>'+esc(to.nama)+'</b></div><div class="pre"><b>'+esc(to.alamat)+'</b></div>'+(to.attn?'<div><b>Attn. '+esc(to.attn)+'</b></div>':"")}
  else h+='<div><i>Pilih tujuan surat</i></div>';
  h+='</div><div class="dt">'+esc(S.kota)+', '+esc(tglIndo(S.tgl))+'</div></div>';
  if(S.showNo&&S.nomor)h+='<div class="quote-number">No. : '+esc(S.nomor)+'</div>';
  h+='<div class="ctr">QUOTATION ( PENAWARAN HARGA)</div>';
  h+='<div>'+esc(S.salam)+'</div><div class="quote-intro">'+esc(S.pembuka)+'</div>';
  var tableHead='<thead><tr><th class="col-no">NO</th><th>NAMA BARANG</th><th class="col-qty">JUMLAH</th><th class="col-price">HARGA/UNIT</th><th class="col-total">TOTAL<br>HARGA</th></tr></thead>';
  var rows="";
  S.items.forEach(function(it,i){
    var t=num(it.qty)*num(it.harga);
    rows+='<tr><td class="c">'+(i+1)+'</td><td>'+esc(it.nama)+'</td><td class="c">'+esc(it.qty)+' '+esc(it.unit)+'</td><td class="r">'+rp(+it.harga||0)+'</td><td class="r">'+rp(t)+'</td></tr>';
  });
  var totals='<tr class="tot"><td class="total-label" colspan="4">SUB TOTAL</td><td class="r">'+rp(c.sub)+'</td></tr>';
  if(S.ppn){
    totals+='<tr class="tot"><td class="total-label" colspan="4">PPN '+esc(+S.ppnRate||0)+'%</td><td class="r">'+rp(c.ppn)+'</td></tr>';
    totals+='<tr class="tot"><td class="total-label" colspan="4">TOTAL</td><td class="r">'+rp(c.total)+'</td></tr>';
  }
  var tail=S.terb?'<div class="terb">Terbilang : '+esc(terbilang(c.total))+'</div>':"";
  var groups=[];
  var itemRows=rows.match(/<tr>[\s\S]*?<\/tr>/g)||[];
  itemRows.forEach(function(row){groups.push({rows:row,tail:""})});
  if(groups.length){
    groups[groups.length-1].rows+=totals;
    groups[groups.length-1].tail=tail;
  }else groups.push({rows:totals,tail:tail});

  $("sheet").innerHTML="";
  $("sheet").style.transform="none";
  $("sheet").style.width=PAGE_WIDTH+"px";
  var cm=+S.margin||3,m=Math.round(cm*96/2.54);
  var pages=[];
  function newPage(){
    var page=document.createElement("section");
    page.className="page";
    page.style.width=PAGE_WIDTH+"px";
    page.style.padding=m+"px";
    page.style.height=PAGE_HEIGHT+"px";
    var content=document.createElement("div");
    content.className="page-content";
    page.appendChild(content);
    $("sheet").appendChild(page);
    pages.push({page:page,content:content,table:null});
    return pages[pages.length-1];
  }
  var current=newPage();
  var intro=document.createElement("div");
  intro.innerHTML=h;
  while(intro.firstChild)current.content.appendChild(intro.firstChild);
  function addTable(page){
    var table=document.createElement("table");
    table.className="q";
    table.innerHTML=tableHead+"<tbody></tbody>";
    page.content.appendChild(table);
    page.table=table;
    return table;
  }
  addTable(current);
  var placedGroups=[];
  groups.forEach(function(group){
    var tbody=current.table.tBodies[0];
    var priorCount=tbody.rows.length;
    var holder=document.createElement("tbody");
    holder.innerHTML=group.rows;
    var added=Array.prototype.slice.call(holder.rows);
    added.forEach(function(row){tbody.appendChild(row)});
    var tailNode=null;
    if(group.tail){
      var tailEl=document.createElement("div");
      tailEl.innerHTML=group.tail;
      tailNode=tailEl.firstChild;
      current.content.appendChild(tailNode);
    }
    if(current.content.getBoundingClientRect().bottom>current.page.getBoundingClientRect().bottom-m+0.5&&priorCount>0){
      added.forEach(function(row){row.remove()});
      if(tailNode)tailNode.remove();
      current=newPage();
      addTable(current);
      added.forEach(function(row){current.table.tBodies[0].appendChild(row)});
      if(group.tail){
        var tailEl=document.createElement("div");
        tailEl.innerHTML=group.tail;
        tailNode=tailEl.firstChild;
        current.content.appendChild(tailNode);
      }
    }
    placedGroups.push({page:current,rows:added,tail:tailNode});
  });
  var closing=document.createElement("div");
  closing.className="closing pre";
  closing.textContent=S.penutup;
  var last=pages[pages.length-1];
  var stampFooter=null;
  if(S.showStamp){
    stampFooter=document.createElement("div");
    stampFooter.className="stamp-footer";
    stampFooter.style.right=m+"px";
    stampFooter.style.bottom=m+"px";
    stampFooter.innerHTML='<img class="stamp-image" src="'+window.WOOIL_ASSETS.stamp+'" alt="Stempel dan tanda tangan PT Woo Il Indonesia">';
    stampFooter.querySelector("img").style.width=(+S.imgW||140)+"px";
  }
  function placeClosing(page){
    if(closing.parentNode)closing.parentNode.removeChild(closing);
    page.content.appendChild(closing);
  }
  function closingOverlapsStamp(page){
    var stamp=page.page.querySelector(".stamp-footer img");
    var availableBottom=stamp?stamp.getBoundingClientRect().top:page.page.getBoundingClientRect().bottom-m;
    return page.content.getBoundingClientRect().bottom+8>availableBottom;
  }
  placeClosing(last);
  if(stampFooter)last.page.appendChild(stampFooter);
  var destination=null;
  while(closingOverlapsStamp(last)&&placedGroups.length){
    if(!destination){
      destination=newPage();
      addTable(destination);
      if(stampFooter)destination.page.appendChild(stampFooter);
    }
    var moved=placedGroups.pop();
    moved.rows.forEach(function(row){row.remove()});
    if(moved.tail)moved.tail.remove();
    for(var r=moved.rows.length-1;r>=0;r--)destination.table.tBodies[0].insertBefore(moved.rows[r],destination.table.tBodies[0].firstChild);
    if(moved.tail)destination.content.appendChild(moved.tail);
    var source=moved.page;
    if(source.table.tBodies[0].rows.length===0)source.table.remove();
    if(source.content.children.length===0){
      source.page.remove();
      pages.splice(pages.indexOf(source),1);
    }
    moved.page=destination;
    placeClosing(destination);
    last=destination;
  }
  var stamp=stampFooter&&stampFooter.querySelector("img");
  if(stamp&&!stamp.complete)stamp.onload=renderSheetNow;
  var kopImage=$("sheet").querySelector(".kop-image");
  if(kopImage&&!kopImage.complete)kopImage.onload=renderSheetNow;
  $("sheet").lastElementChild.classList.add("last-page");
  layout();
}
function fit(){
  var w=$("wrap"),s=$("sheet");
  if(window.matchMedia&&window.matchMedia("print").matches)return;
  var k=Math.min(1,w.clientWidth/PAGE_WIDTH);
  s.style.transform="scale("+k+")";
  w.style.height=(s.offsetHeight*k)+"px";
}
function layout(){
  var cm=+S.margin||3;
  var n=$("sheet").querySelectorAll(".page").length;
  $("pgInfo").textContent="Surat ini "+n+" halaman (A4, margin "+cm+" cm). Teks penutup mengikuti tabel; stempel berada di kanan bawah halaman terakhir.";
  fit();
}
window.addEventListener("load",layout);
window.addEventListener("resize",fit);
window.addEventListener("beforeprint",function(){renderSheetNow();$("sheet").style.transform="none";$("wrap").style.height="auto"});
window.addEventListener("afterprint",fit);

/* ---------- form ---------- */
function bindText(id,key,after){
  var el=$(id);el.value=S[key]==null?"":S[key];
  el.oninput=function(){S[key]=el.value;saveDraft();renderSheet();if(after)after()};
}
function bindCheck(id,key,after){
  var el=$(id);el.checked=!!S[key];
  el.onchange=function(){S[key]=el.checked;saveDraft();renderSheet();if(after)after()};
}
function renderTo(){
  var sel=$("selTo");sel.innerHTML="";
  store.recipients.forEach(function(r){var o=document.createElement("option");o.value=r.id;o.textContent=r.nama+(r.attn?" – Attn. "+r.attn:"");sel.appendChild(o)});
  if(!store.recipients.length){var o=document.createElement("option");o.textContent="(belum ada tujuan)";o.value="";sel.appendChild(o)}
  sel.value=S.toId;
  if(sel.value!==S.toId&&store.recipients.length){S.toId=store.recipients[0].id;sel.value=S.toId}
}
var editId=null;
function openToForm(r){
  editId=r?r.id:null;
  $("toNama").value=r?r.nama:"";$("toAlamat").value=r?r.alamat:"";$("toAttn").value=r?r.attn:"";
  $("toForm").hidden=false;$("toNama").focus();
}
$("selTo").onchange=function(){S.toId=this.value;saveDraft();renderSheet()};
$("toAdd").onclick=function(){openToForm(null)};
$("toEdit").onclick=function(){var r=store.recipients.filter(function(x){return x.id===S.toId})[0];if(r)openToForm(r)};
$("toCancel").onclick=function(){$("toForm").hidden=true};
$("toDel").onclick=function(){
  var r=store.recipients.filter(function(x){return x.id===S.toId})[0];if(!r)return;
  if(!confirm("Hapus tujuan \""+r.nama+"\"?"))return;
  store.recipients=store.recipients.filter(function(x){return x.id!==r.id});
  S.toId=(store.recipients[0]||{}).id||"";persist();saveDraft();renderTo();renderSheet();
};
$("toOk").onclick=function(){
  var nama=$("toNama").value.trim();if(!nama){alert("Nama PT wajib diisi.");return}
  var o={nama:nama,alamat:$("toAlamat").value.trim(),attn:$("toAttn").value.trim()};
  if(editId){store.recipients.forEach(function(r){if(r.id===editId){r.nama=o.nama;r.alamat=o.alamat;r.attn=o.attn}})}
  else{o.id=uid();store.recipients.push(o);S.toId=o.id}
  persist();saveDraft();$("toForm").hidden=true;renderTo();renderSheet();
};

function renderItems(){
  var box=$("items");box.innerHTML="";
  S.items.forEach(function(it,i){
    var d=document.createElement("div");d.className="item";
    var opts=UNITS.map(function(u){return '<option'+(u===it.unit?" selected":"")+'>'+u+'</option>'}).join("");
    if(UNITS.indexOf(it.unit)<0)opts+='<option selected>'+esc(it.unit)+'</option>';
    d.innerHTML='<div class="head"><span>Barang '+(i+1)+'</span><button class="btn sm del" data-rm="'+i+'">Hapus</button></div>'+
      '<label>Nama barang<input data-f="nama" value="'+esc(it.nama)+'" placeholder="Nama barang"></label>'+
      '<div class="row"><label>Jumlah<input data-f="qty" type="text" inputmode="decimal" autocomplete="off" maxlength="9" value="'+esc(it.qty)+'"></label>'+
      '<label>Satuan<select data-f="unit">'+opts+'</select></label></div>'+
      '<label>Harga satuan (Rp)<input data-f="harga" type="text" inputmode="numeric" autocomplete="off" maxlength="17" value="'+esc(fmtNum(it.harga))+'" placeholder="0"></label>'+
      '<div class="sum">Total: <span data-tot>'+rp(num(it.qty)*num(it.harga))+'</span></div>';
    d.querySelectorAll("[data-f]").forEach(function(el){
      var ev=el.tagName==="SELECT"?"onchange":"oninput";
      el[ev]=function(){
        var f=el.dataset.f,v=el.value;
        if(f==="harga"){var dg=v.replace(/\D/g,"").slice(0,13).replace(/^0+(?=\d)/,"");el.value=dg?dg.replace(/\B(?=(\d{3})+(?!\d))/g,"."):"";v=dg}
        else if(f==="qty"){var q=v.replace(",",".").replace(/[^\d.]/g,"");var pt=q.indexOf(".");if(pt>=0)q=q.slice(0,pt+1)+q.slice(pt+1).replace(/\./g,"");q=q.slice(0,9);if(q!==v)el.value=q;v=q}
        it[f]=v;
        d.querySelector("[data-tot]").textContent=rp(num(it.qty)*num(it.harga));
        saveDraft();renderSheet();grand();
      };
    });
    d.querySelector("[data-rm]").onclick=function(){
      if(S.items.length===1){S.items[0]={id:uid(),nama:"",qty:1,unit:"pcs",harga:0}}
      else S.items.splice(i,1);
      saveDraft();renderItems();renderSheet();grand();
    };
    box.appendChild(d);
  });
  grand();
}
function grand(){var c=calc();$("grand").textContent="Total keseluruhan: "+rp(c.total)}
$("addItem").onclick=function(){
  var last=S.items[S.items.length-1];
  S.items.push({id:uid(),nama:"",qty:1,unit:last?last.unit:"pcs",harga:0});
  saveDraft();renderItems();renderSheet();
  var ins=$("items").querySelectorAll('[data-f="nama"]');ins[ins.length-1].focus();
};

/* ---------- riwayat ---------- */
function renderHist(){
  var box=$("hist");box.innerHTML="";
  if(!store.history.length){box.innerHTML='<p class="hint">Belum ada surat tersimpan. Tekan "Simpan" di bagian atas untuk menyimpan surat ini.</p>';return}
  store.history.slice().reverse().forEach(function(h){
    var to=store.recipients.filter(function(r){return r.id===h.s.toId})[0];
    var tot=0;h.s.items.forEach(function(it){tot+=num(it.qty)*num(it.harga)});
    if(h.s.ppn)tot*=1+(+h.s.ppnRate||0)/100;
    var d=document.createElement("div");d.className="hist";
    d.innerHTML='<div><b>'+esc(to?to.nama:"(tanpa tujuan)")+'</b><small>'+esc(tglIndo(h.s.tgl))+' · '+rp(tot)+'</small></div>'+
      '<div class="history-actions"><button class="btn sm" data-o>Buka</button><button class="btn sm" data-d>Duplikat</button><button class="btn sm del" data-x>Hapus</button></div>';
    d.querySelector("[data-o]").onclick=function(){S=JSON.parse(JSON.stringify(h.s));saveDraft();refresh()};
    d.querySelector("[data-d]").onclick=function(){S=JSON.parse(JSON.stringify(h.s));S.id=uid();S.tgl=todayISO();saveDraft();refresh()};
    d.querySelector("[data-x]").onclick=function(){
      if(!confirm("Hapus surat ini dari riwayat?"))return;
      store.history=store.history.filter(function(x){return x!==h});persist();renderHist();
    };
    box.appendChild(d);
  });
}
$("bSave").onclick=function(){
  var snap=JSON.parse(JSON.stringify(S)),found=false;
  store.history.forEach(function(h){if(h.s.id===snap.id){h.s=snap;found=true}});
  if(!found)store.history.push({s:snap});
  persist();renderHist();
  var b=$("bSave");b.textContent="Tersimpan";setTimeout(function(){b.textContent="Simpan"},1400);
};
$("bNew").onclick=function(){
  if(!confirm("Mulai surat baru? Surat yang sedang diisi belum tersimpan kecuali sudah ditekan Simpan."))return;
  S=blank();saveDraft();refresh();
};
$("bPrint").onclick=async function(){
  var button=$("bPrint"),oldLabel=button.textContent;
  if(/Android/i.test(navigator.userAgent)){
    button.disabled=true;button.textContent="Membuka cetak...";
    try{
      clearTimeout(rT);renderSheetNow();window.print();
    }catch(err){
      console.error(err);
      alert("Menu cetak PDF gagal dibuka: "+(err&&err.message?err.message:String(err)));
    }finally{
      button.disabled=false;button.textContent=oldLabel;
    }
    return;
  }
  if(typeof html2pdf!=="function"){
    alert("Fitur unduh PDF belum siap. Muat ulang halaman dan coba kembali.");
    return;
  }
  var holder=null,downloadUrl=null;
  button.disabled=true;button.textContent="Menyiapkan PDF...";
  try{
    clearTimeout(rT);renderSheetNow();
    var to=store.recipients.filter(function(r){return r.id===S.toId})[0];
    var nama=(to?to.nama:"Tanpa Tujuan").replace(/[<>:"/\\|?*\x00-\x1f]/g,"").replace(/\s+/g," ").trim().toUpperCase();
    var tanggal=tglIndo(S.tgl).replace(/\s+/g,"").toUpperCase();
    var filename="SURAT PENAWARAN "+nama+" "+tanggal+".pdf";
    var exportNode=$("sheet").cloneNode(true);
    exportNode.removeAttribute("id");
    exportNode.classList.add("pdf-export");
    exportNode.style.cssText="width:"+PAGE_WIDTH+"px;transform:none;position:static;margin:0;";
    // Leave one CSS pixel for html2canvas rounding so each A4 section stays on one PDF page.
    exportNode.querySelectorAll(".page").forEach(function(page){page.style.width=PAGE_WIDTH+"px";page.style.height=(PAGE_HEIGHT-1)+"px";page.style.margin="0";page.style.transform="none"});
    var expectedPageCount=exportNode.querySelectorAll(".page").length;
    holder=document.createElement("div");
    holder.setAttribute("aria-hidden","true");
    holder.style.cssText="position:fixed;left:0;top:0;width:"+PAGE_WIDTH+"px;background:#fff;opacity:0;pointer-events:none;";
    holder.appendChild(exportNode);
    document.body.appendChild(holder);

    await Promise.all(Array.from(exportNode.querySelectorAll("img")).map(function(image){
      if(image.complete){
        if(image.naturalWidth>0)return Promise.resolve();
        return Promise.reject(new Error("Gambar gagal dimuat untuk PDF: "+image.src));
      }
      return new Promise(function(resolve,reject){
        image.addEventListener("load",resolve,{once:true});
        image.addEventListener("error",function(){reject(new Error("Gambar gagal dimuat untuk PDF: "+image.src))},{once:true});
      });
    }));

    var options={
      margin:0,
      image:{type:"jpeg",quality:0.98},
      html2canvas:{scale:2,useCORS:true,allowTaint:false,backgroundColor:"#ffffff",width:PAGE_WIDTH,windowWidth:PAGE_WIDTH,scrollX:0,scrollY:0},
      jsPDF:{unit:"mm",format:"a4",orientation:"portrait"},
    };
    var pdf=await html2pdf().set(options).from(exportNode).toPdf().get("pdf");
    while(pdf.internal.getNumberOfPages()>expectedPageCount)pdf.deletePage(pdf.internal.getNumberOfPages());

    var blob=pdf.output("blob");
    if(!(blob instanceof Blob)||blob.size===0)throw new Error("PDF kosong atau gagal dibuat.");
    downloadUrl=URL.createObjectURL(blob);
    var link=document.createElement("a");
    link.href=downloadUrl;
    link.download=filename;
    link.style.display="none";
    if(!("download" in link))link.target="_blank";
    document.body.appendChild(link);
    link.click();
    link.remove();
  }catch(err){
    console.error(err);
    var detail=err&&err.message?err.message:String(err);
    alert("PDF gagal dibuat atau diunduh: "+detail);
  }finally{
    if(holder)holder.remove();
    button.disabled=false;button.textContent=oldLabel;
    if(downloadUrl)setTimeout(function(){URL.revokeObjectURL(downloadUrl)},60000);
  }
};

/* ---------- tab mobile ---------- */
document.querySelectorAll(".tabs button").forEach(function(b){
  b.onclick=function(){
    document.body.dataset.tab=b.dataset.t;
    document.querySelectorAll(".tabs button").forEach(function(x){x.classList.toggle("on",x===b)});
    setTimeout(function(){if(b.dataset.t==="preview")renderSheetNow();else fit()},30);window.scrollTo(0,0);
  };
});

/* ---------- init ---------- */
function refresh(){
  if(S.margin==null)S.margin=3;if(S.imgW==null||S.imgW===230)S.imgW=140;
  renderTo();
  bindText("kota","kota");bindText("tgl","tgl");bindText("nomor","nomor");
  bindCheck("showNo","showNo",function(){$("noWrap").hidden=!S.showNo});$("noWrap").hidden=!S.showNo;
  bindText("salam","salam");bindText("pembuka","pembuka");bindText("penutup","penutup");
  bindCheck("ppn","ppn",grand);bindText("ppnRate","ppnRate",grand);bindCheck("terb","terb");
  bindCheck("showStamp","showStamp");
  bindText("margin","margin");bindText("imgW","imgW");
  renderItems();renderHist();renderSheetNow();
}
refresh();
})();
