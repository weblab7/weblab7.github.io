/* Excel (xlsx) بدون مكتبات: كتابة ملف بصيغة xlsx وقراءته */
(function(g){
 var TE=g.TextEncoder?new TextEncoder():null;
 function enc(s){return new TextEncoder().encode(s)}
 var TBL=(function(){var t=new Int32Array(256);for(var n=0;n<256;n++){var c=n;for(var k=0;k<8;k++)c=(c&1)?(0xEDB88320^(c>>>1)):(c>>>1);t[n]=c}return t})();
 function crc32(u8){var c=-1;for(var i=0;i<u8.length;i++)c=TBL[(c^u8[i])&0xFF]^(c>>>8);return (c^-1)>>>0}
 function xesc(s){return String(s==null?'':s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;')}
 function colName(i){var s='';i++;while(i>0){var m=(i-1)%26;s=String.fromCharCode(65+m)+s;i=Math.floor((i-1)/26)}return s}
 function zip(files){
  var parts=[],central=[],off=0;
  files.forEach(function(f){
   var name=enc(f.name),crc=crc32(f.data),len=f.data.length;
   var lh=new DataView(new ArrayBuffer(30));
   lh.setUint32(0,0x04034b50,true);lh.setUint16(4,20,true);lh.setUint16(6,0,true);lh.setUint16(8,0,true);lh.setUint16(10,0,true);lh.setUint16(12,0,true);
   lh.setUint32(14,crc,true);lh.setUint32(18,len,true);lh.setUint32(22,len,true);lh.setUint16(26,name.length,true);lh.setUint16(28,0,true);
   parts.push(new Uint8Array(lh.buffer),name,f.data);
   var ch=new DataView(new ArrayBuffer(46));
   ch.setUint32(0,0x02014b50,true);ch.setUint16(4,20,true);ch.setUint16(6,20,true);ch.setUint16(8,0,true);ch.setUint16(10,0,true);ch.setUint16(12,0,true);ch.setUint16(14,0,true);
   ch.setUint32(16,crc,true);ch.setUint32(20,len,true);ch.setUint32(24,len,true);ch.setUint16(28,name.length,true);ch.setUint16(30,0,true);ch.setUint16(32,0,true);
   ch.setUint16(34,0,true);ch.setUint16(36,0,true);ch.setUint32(38,0,true);ch.setUint32(42,off,true);
   central.push(new Uint8Array(ch.buffer),name);
   off+=30+name.length+len;
  });
  var cdSize=central.reduce(function(a,b){return a+b.length},0);
  var eo=new DataView(new ArrayBuffer(22));
  eo.setUint32(0,0x06054b50,true);eo.setUint16(8,files.length,true);eo.setUint16(10,files.length,true);eo.setUint32(12,cdSize,true);eo.setUint32(16,off,true);
  return new Blob(parts.concat(central,[new Uint8Array(eo.buffer)]),{type:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'});
 }
 function sheetXml(rows){
  var body=rows.map(function(r,ri){
   return '<row r="'+(ri+1)+'">'+r.map(function(v,ci){
    var ref=colName(ci)+(ri+1);
    if(typeof v==='number'&&isFinite(v))return '<c r="'+ref+'"><v>'+v+'</v></c>';
    return '<c r="'+ref+'" t="inlineStr"><is><t xml:space="preserve">'+xesc(v)+'</t></is></c>';
   }).join('')+'</row>';
  }).join('');
  return '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><cols><col min="1" max="12" width="18" customWidth="1"/></cols><sheetData>'+body+'</sheetData></worksheet>';
 }
 g.XLSXBuild=function(rows,sheetName){
  return zip([
   {name:'[Content_Types].xml',data:enc('<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/></Types>')},
   {name:'_rels/.rels',data:enc('<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/></Relationships>')},
   {name:'xl/workbook.xml',data:enc('<?xml version="1.0" encoding="UTF-8" standalone="yes"?><workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><sheets><sheet name="'+xesc(sheetName||'Sheet1')+'" sheetId="1" r:id="rId1"/></sheets></workbook>')},
   {name:'xl/_rels/workbook.xml.rels',data:enc('<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet1.xml"/></Relationships>')},
   {name:'xl/worksheets/sheet1.xml',data:enc(sheetXml(rows))}
  ]);
 };
 function inflate(u8){
  if(!g.DecompressionStream)return Promise.reject(new Error('no inflate'));
  var ds=new g.DecompressionStream('deflate-raw');
  var stream=new Blob([u8]).stream().pipeThrough(ds);
  return new Response(stream).arrayBuffer().then(function(b){return new Uint8Array(b)});
 }
 function unzip(buf){
  var dv=new DataView(buf),u8=new Uint8Array(buf),i=u8.length-22,entries=[];
  while(i>=0&&dv.getUint32(i,true)!==0x06054b50)i--;
  if(i<0)return Promise.reject(new Error('bad zip'));
  var n=dv.getUint16(i+10,true),p=dv.getUint32(i+16,true),jobs=[];
  for(var k=0;k<n;k++){
   if(dv.getUint32(p,true)!==0x02014b50)break;
   var method=dv.getUint16(p+10,true),csize=dv.getUint32(p+20,true),nl=dv.getUint16(p+28,true),el=dv.getUint16(p+30,true),cl=dv.getUint16(p+32,true),lho=dv.getUint32(p+42,true);
   var name=new TextDecoder().decode(u8.subarray(p+46,p+46+nl));
   var lnl=dv.getUint16(lho+26,true),lel=dv.getUint16(lho+28,true),start=lho+30+lnl+lel;
   var data=u8.subarray(start,start+csize);
   entries.push({name:name,data:data,method:method});
   p+=46+nl+el+cl;
  }
  entries.forEach(function(e){
   if(e.method===0)jobs.push(Promise.resolve(e));
   else jobs.push(inflate(e.data).then(function(out){e.data=out;return e}));
  });
  return Promise.all(jobs).then(function(list){
   var o={};list.forEach(function(e){o[e.name]=new TextDecoder().decode(e.data)});
   return o;
  });
 }
 function cellText(c,shared){
  var t=c.getAttribute('t');
  if(t==='inlineStr'){var is=c.getElementsByTagName('t')[0];return is?is.textContent:''}
  var v=c.getElementsByTagName('v')[0];var raw=v?v.textContent:'';
  if(t==='s')return shared[Number(raw)]||'';
  return raw;
 }
 g.XLSXRead=function(file){
  return file.arrayBuffer().then(function(buf){return unzip(buf)}).then(function(files){
   var sheetName=Object.keys(files).filter(function(n){return /^xl\/worksheets\/sheet\d+\.xml$/.test(n)}).sort()[0];
   if(!sheetName)throw new Error('no sheet');
   var doc=new DOMParser().parseFromString(files[sheetName],'application/xml');
   var shared=[];
   if(files['xl/sharedStrings.xml']){
    var sd=new DOMParser().parseFromString(files['xl/sharedStrings.xml'],'application/xml');
    var sis=sd.getElementsByTagName('si');
    for(var i=0;i<sis.length;i++){var ts=sis[i].getElementsByTagName('t'),s='';for(var j=0;j<ts.length;j++)s+=ts[j].textContent;shared.push(s)}
   }
   var rows=[],trs=doc.getElementsByTagName('row');
   for(var r=0;r<trs.length;r++){
    var cells=trs[r].getElementsByTagName('c'),row=[];
    for(var c=0;c<cells.length;c++){
     var ref=cells[c].getAttribute('r')||'',m=/^([A-Z]+)/.exec(ref),ci=0;
     if(m){var cs=m[1];for(var q=0;q<cs.length;q++)ci=ci*26+(cs.charCodeAt(q)-64);ci--}
     row[ci]=cellText(cells[c],shared);
    }
    rows.push(row);
   }
   return rows;
  });
 };
})(window);
