let c=document.querySelectorAll(".innews")

async function getnews(){
    try {
       let a= await fetch("https://newsdata.io/api/1/latest?apikey=pub_1af5685161fe40d7a0230c979f5af8de&q=startup%20and%20investments%20")
        let b= await a.json()
    
        for(let i=0;i < c.length;i++){   // ✅ fixed <= to <
            c[i].innerHTML = `${b.results[i].title}` // ✅ assign directly, no forEach
            c[i].onclick=()=>{
                window.location.href=`${b.results[i].link}`
            }
        }
    }
    catch(err){
        console.log("cant get the data")
    }
}
getnews()


setInterval(() => {
    let m=post.value
   if(m.length>1){
sendit.style.backgroundColor=" rgba(255, 93, 12, 0.954)"
} 
else if(m.length<2){
sendit.style.backgroundColor=" rgba(132, 132, 132, 0.95)"
} 
},100);
let i = 0; // declare once
let pushup=0
push.onclick = () => {
    pushup++
    if(pushup%2===0){ i--;
  pushn.innerHTML = i;
 }
      if(pushup%2!=0){i++
  pushn.innerHTML = i;
  ;}
}
let j = 0; // declare once
let pushdown=0
pull.onclick = () => {
    pushdown++
    if(pushdown%2===0){ j--;
  pulln.innerHTML = j;
 }
      if(pushdown%2!=0){j++
  pulln.innerHTML = j;
  ;}
}
let k = 0; // declare once
let save=0
savepost.onclick = () => {
    save++
    if(save%2===0){ k--;
  savedn.innerHTML =k;
  savepost.style.fill="orange"
 }
      if(save%2!=0){k++
  savedn.innerHTML = k;
  ;}
}
