function el(i){return document.getElementById(i)}
firebase.initializeApp({
apiKey:"AIzaSyA2w-RphYmoxXtqfvbQ7kDWAFzSzXiOmUk",
authDomain:"wallaiey-schools.firebaseapp.com",
projectId:"wallaiey-schools",
storageBucket:"wallaiey-schools.firebasestorage.app",
messagingSenderId:"730776389482",
appId:"1:730776389482:web:3600702d3acb70ea548713"});
var auth=firebase.auth(),db=firebase.firestore();
var uid=null,logoData="",students=[],editingId=null;
var subjects=["English","Mathematics","General Paper*","Subsidiary ICT*","Subsidiary Mathematics*","Biology","Chemistry","Physics","Geography","History","CRE / Divinity","Agriculture","ICT","Literature","Kiswahili","IPS","Economics*","Entrepreneurship"];
function isA(){return el("cls").value=="S.5"||el("cls").value=="S.6"}
function signup(){el("msg").textContent="Please wait...";
auth.createUserWithEmailAndPassword(el("email").value.trim(),el("pass").value)
.catch(function(e){alert(e.message)})}
function login(){el("msg").textContent="Please wait...";
auth.signInWithEmailAndPassword(el("email").value.trim(),el("pass").value)
.catch(function(e){alert(e.message)})}
auth.onAuthStateChanged(function(u){uid=u?u.uid:null;
el("auth").classList.toggle("hide",!!u);
el("app").classList.toggle("hide",!u);
if(u){db.collection("schools").doc(uid).get().then(function(d){
if(d.exists)applyProfile(d.data())});listenStudents()}});
function loadLogo(e){var img=new Image(),r=new FileReader();
r.onload=function(){img.onload=function(){
var c=document.createElement("canvas"),s=Math.min(1,900/img.width);
c.width=img.width*s;c.height=img.height*s;
c.getContext("2d").drawImage(img,0,0,c.width,c.height);
logoData=c.toDataURL("image/png");el("logoImg").src=logoData;
alert("Logo loaded, tap SAVE SCHOOL PROFILE")};
img.src=r.result};r.readAsDataURL(e.target.files[0])}
function saveProfile(){var p={name:el("schName").value,
motto:el("schMotto").value,addr:el("schAddr").value,
phone:el("schPhone").value,logo:logoData};
db.collection("schools").doc(uid).set(p,{merge:true})
.then(function(){applyProfile(p);alert("Profile saved")})
.catch(function(e){alert(e.message)})}
function applyProfile(p){el("schName").value=p.name||"";
el("schMotto").value=p.motto||"";el("schAddr").value=p.addr||"";
el("schPhone").value=p.phone||"";logoData=p.logo||"";
el("logoImg").src=logoData;
el("logoImg").style.display=logoData?"inline":"none";
el("hName").textContent=p.name||"School Name";
el("hMotto").textContent=p.motto||"";
el("hAddr").textContent=(p.addr||"")+(p.phone?" | "+p.phone:"")}
function buildRows(data){var old=data||{},h="";
subjects.forEach(function(s){if(!isA()&&s.endsWith("*"))return;
var n=s.replace("*",""),v=old[n]||["",""];
h+="<tr><td>"+n+"</td><td><input type='number' class='m' value='"+v[0]+"' oninput='calc()'></td>";
h+="<td><input type='number' class='e' value='"+v[1]+"' oninput='calc()'></td>";
h+="<td class='a'>-</td><td class='g'>-</td><td class='r'>-</td></tr>"});
el("rows").innerHTML=h;calc()}
function grade(v){if(isA()){
if(v>=80)return["A","6 Points",6];if(v>=70)return["B","5 Points",5];
if(v>=60)return["C","4 Points",4];if(v>=50)return["D","3 Points",3];
if(v>=40)return["E","2 Points",2];if(v>=35)return["O","1 Point",1];
return["F","0 Points",0]}
if(v>=80)return["A","Exceptional",0];
if(v>=70)return["B","Outstanding",0];
if(v>=60)return["C","Satisfactory",0];
if(v>=50)return["D","Basic",0];return["E","Elementary",0]}
function calc(){var t=0,n=0,p=0;
document.querySelectorAll("#rows tr").forEach(function(r){
var m=r.querySelector(".m").value,e=r.querySelector(".e").value;
r.classList.toggle("blank",m==""&&e=="");
if(m==""&&e==""){r.querySelector(".a").textContent="-";
r.querySelector(".g").textContent="-";r.querySelector(".r").textContent="-"}
else{var a=((+m||0)+(+e||0))/2,g=grade(a);
r.querySelector(".a").textContent=a.toFixed(1);
r.querySelector(".g").textContent=g[0];
r.querySelector(".r").textContent=g[1];t+=a;n++;p+=g[2]}});
el("total").textContent=t.toFixed(1);
el("overall").textContent=n?(t/n).toFixed(1):0;
el("points").textContent=n?(isA()?p+" Points":grade(t/n)[0]+" "+grade(t/n)[1]):"-";
if(n&&!el("ct").dataset.manual)el("ct").value=(el("sname").value.split(" ")[0]||"")+", "+grade(t/n)[1].toLowerCase()+" performance. Keep working hard.";
if(n&&!el("ht").dataset.manual)el("ht").value=grade(t/n)[1]+" performance."}
function saveStudent(){if(!el("sname").value.trim())return alert("Enter name");
calc();var subs=[];
document.querySelectorAll("#rows tr").forEach(function(r){
var m=r.querySelector(".m").value,e=r.querySelector(".e").value;
if(m!=""||e!="")subs.push([r.cells[0].textContent,m,e,
r.querySelector(".a").textContent,r.querySelector(".g").textContent,
r.querySelector(".r").textContent])});
var d={name:el("sname").value,cls:el("cls").value,stream:el("stream").value,
term:el("term").value,year:el("year").value,pos:el("pos").value,subs:JSON.stringify(subs),
total:el("total").textContent,overall:el("overall").textContent,
points:el("points").textContent,ct:el("ct").value,ht:el("ht").value,
next:el("next").value,fees:el("fees").value,created:Date.now()};
var col=db.collection("schools").doc(uid).collection("students");
(editingId?col.doc(editingId).set(d):col.add(d))
.then(function(){alert("Saved online");newStudent()})
.catch(function(e){alert(e.code+" "+e.message)})}
function listenStudents(){
db.collection("schools").doc(uid).collection("students")
.orderBy("created").onSnapshot(function(s){students=[];
