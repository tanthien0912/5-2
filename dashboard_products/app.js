const API = "https://api.escuelajs.co/api/v1/products";

let data = [];
let currentPage = 1;
let sortField = "";
let asc = true;

async function fetchData(){
  const res = await fetch(API);
  data = await res.json();
  render();
}

function render(){
  let filtered = [...data];
  const search = document.getElementById("search").value.toLowerCase();
  filtered = filtered.filter(p => p.title.toLowerCase().includes(search));

  if(sortField){
    filtered.sort((a,b)=>{
      if(a[sortField] < b[sortField]) return asc?-1:1;
      if(a[sortField] > b[sortField]) return asc?1:-1;
      return 0;
    });
  }

  const pageSize = Number(document.getElementById("pageSize").value);
  const start = (currentPage-1)*pageSize;
  const pageData = filtered.slice(start, start+pageSize);

  const table = document.getElementById("table");
  table.innerHTML = "";

  pageData.forEach(p=>{
    const tr = document.createElement("tr");
    tr.title = p.description;
    tr.onclick = ()=>openDetail(p);

    tr.innerHTML = `
      <td>${p.id}</td>
      <td>${p.title}</td>
      <td>${p.price}</td>
      <td>${p.category?.name}</td>
      <td><img src="${p.images?.[0]}" width="50"/></td>
    `;
    table.appendChild(tr);
  });

  renderPagination(filtered.length, pageSize);
}

function renderPagination(total, size){
  const pages = Math.ceil(total/size);
  const div = document.getElementById("pagination");
  div.innerHTML = "";

  for(let i=1;i<=pages;i++){
    const btn = document.createElement("button");
    btn.innerText = i;
    btn.onclick = ()=>{currentPage=i; render();}
    div.appendChild(btn);
  }
}

function sortBy(field){
  if(sortField===field) asc=!asc;
  else {sortField=field; asc=true;}
  render();
}

function exportCSV(){
  let csv = "id,title,price\n";
  data.forEach(p=>{
    csv += `${p.id},${p.title},${p.price}\n`;
  });
  const blob = new Blob([csv]);
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = "data.csv";
  a.click();
}

function openDetail(p){
  alert("Detail: "+p.title+" - "+p.price);
}

function openCreate(){
  const title = prompt("Title:");
  const price = prompt("Price:");

  fetch(API,{
    method:"POST",
    headers:{"Content-Type":"application/json"},
    body:JSON.stringify({
      title,
      price:Number(price),
      description:"new product",
      categoryId:1,
      images:["https://placeimg.com/640/480/any"]
    })
  }).then(fetchData);
}

fetchData();
