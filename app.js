
const load=k=>JSON.parse(localStorage.getItem(k)||"[]");
const save=(k,v)=>localStorage.setItem(k,JSON.stringify(v));

let editId=null;

function openPage(id,e){
document.querySelectorAll('.page').forEach(p=>p.style.display='none');
document.getElementById(id).style.display='block';
document.querySelectorAll('.tab button').forEach(b=>b.classList.remove('active'));
if(e) e.target.classList.add('active');
if(id==='products') renderProducts();
if(id==='invoice'){ renderInvoiceSearch();renderInvoice();}
if(id==='history') renderHistory();
}

function renderProducts(){
let q=document.getElementById('productSearch').value.toLowerCase();
let list=load('products');
let box=document.getElementById('productList'); box.innerHTML='';
list.filter(p=>p.name.toLowerCase().includes(q)).forEach(p=>{
box.innerHTML+=`<div class='list-item'><b>${p.name}</b><br>Rate: PKR ${p.rate}
<button onclick="openEdit(${p.id})">Edit</button></div>`;
});
}

function addProduct(){
let name=document.getElementById('pName').value.trim();
let rate=Number(document.getElementById('pRate').value);
if(!name||!rate) return alert('Enter valid details');
let list=load('products');
list.push({id:Date.now(),name,rate});
save('products',list);
renderProducts();
}

function openEdit(id){
let p=load('products').find(x=>x.id===id);
editId=id;
document.getElementById('editName').value=p.name;
document.getElementById('editRate').value=p.rate;
document.getElementById('editPopup').style.display='flex';
}

function closeEdit(){document.getElementById('editPopup').style.display='none';}

function saveProductEdit(){
let list=load('products');
let p=list.find(x=>x.id===editId);
p.name=document.getElementById('editName').value.trim();
p.rate=Number(document.getElementById('editRate').value);
save('products',list);
closeEdit();
renderProducts();
}

function renderInvoiceSearch(){
let q=document.getElementById('invoiceSearch').value.toLowerCase();
let list=load('products');
let box=document.getElementById('invoiceSearchList'); box.innerHTML='';
list.filter(p=>p.name.toLowerCase().includes(q)).forEach(p=>{
box.innerHTML+=`<div class='list-item'><b>${p.name}</b> PKR ${p.rate}
<button onclick="addToInvoice(${p.id})">Add</button></div>`;
});
}

function addToInvoice(id){
let p=load('products').find(x=>x.id===id);
let inv=load('invoice');
inv.push({id:Date.now(),name:p.name,rate:p.rate,quantity:1,discount:0,tax:0});
save('invoice',inv);
renderInvoice();
}

function renderInvoice(){
let list=load('invoice');
let box=document.getElementById('invoiceList'); box.innerHTML='';
let total=0;

list.forEach(i=>{
let sub=(i.rate*i.quantity)-i.discount;
let tax=(sub*(i.tax||0))/100;
let fin=sub+tax;
total+=fin;
box.innerHTML+=`
<div class='list-item'>
<b>${i.name}</b><br>
Qty <input type='number' value='${i.quantity}' onchange='updateQty(${i.id},this.value)' style='width:70px'>
Disc <input type='number' value='${i.discount}' onchange='updateDisc(${i.id},this.value)' style='width:70px'>
Tax% <input type='number' value='${i.tax}' onchange='updateTax(${i.id},this.value)' style='width:70px'>
<br><b>Line Total: PKR ${fin.toFixed(2)}</b>
</div>`;
});
document.getElementById('totalAmount').innerText=total.toFixed(2);
}

function updateQty(id,v){let x=load('invoice');let i=x.find(e=>e.id===id);i.quantity=Number(v);save('invoice',x);renderInvoice();}
function updateDisc(id,v){let x=load('invoice');let i=x.find(e=>e.id===id);i.discount=Number(v);save('invoice',x);renderInvoice();}
function updateTax(id,v){let x=load('invoice');let i=x.find(e=>e.id===id);i.tax=Number(v);save('invoice',x);renderInvoice();}

function clearInvoice(){save('invoice',[]);renderInvoice();}

function renderHistory(){
let h=load('invoice_history').reverse();
let box=document.getElementById('historyList'); box.innerHTML='';
h.forEach(e=>{
box.innerHTML+=`<div class='list-item'><b>${e.customer}</b><br>${e.date}<br>Total: ${e.total}</div>`;
});
}

function clearHistory(){save('invoice_history',[]);renderHistory();}

async function generatePDF(){
const {jsPDF}=window.jspdf;
const doc=new jsPDF();
let y=12;

doc.setFont("Helvetica","bold");
doc.setFontSize(22);
doc.text("MAsad Billing",10,y); y+=10;

doc.setFont("Helvetica","normal");
doc.setFontSize(14);
let name=document.getElementById('invoiceName').value||'Unknown';
doc.text("Customer: "+name,10,y); y+=10;
doc.text("Date: "+new Date().toLocaleString(),10,y); y+=12;

let list=load('invoice');
let sum=0;

list.forEach(i=>{
let sub=(i.rate*i.quantity)-i.discount;
let tax=(sub*(i.tax||0))/100;
let fin=sub+tax;
sum+=fin;

doc.setFont("Helvetica","bold");
doc.text(i.name,10,y); y+=6;
doc.setFont("Helvetica","normal");
doc.text(`Qty:${i.quantity} | Rate:${i.rate} | Disc:${i.discount} | Tax:${i.tax}%`,12,y);y+=6;
doc.text(`Total: PKR ${fin.toFixed(2)}`,12,y); y+=10;
});

doc.setFont("Helvetica","bold");
doc.setFontSize(16);
doc.text("Grand Total: PKR "+sum.toFixed(2),105,y,{align:"center"});

doc.save("invoice.pdf");

let h=load('invoice_history');
h.push({id:Date.now(),customer:name,total:sum,date:new Date().toLocaleString(),items:list});
save('invoice_history',h);
}
