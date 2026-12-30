const url = new URLSearchParams(location.search).get("url");
document.getElementById("site").textContent = url;
