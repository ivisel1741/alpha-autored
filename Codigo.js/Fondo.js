function lines(){
    let sizew = Math.random()*22;
    let duration = Math.random*3;
    let e = document.createElement("div");
    e.setAttribute("class","circle");
    document.body.appendChild(e);
    e.style.width = 12 + sizew + "px";
    e.style.left = Math.random() * +innerWidth + "px";
    e.style.animationDuration = + duration +"s"; 

    setTimeout(function() {
        document.body.removeChild(e);
    }, 5000);
}

setInterval(function(){
    lines();
}, 200);