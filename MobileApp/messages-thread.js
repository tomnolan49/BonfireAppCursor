(function () {
  var form = document.getElementById("msg-composer-form");
  var input = document.getElementById("msg-input");
  var stack = document.getElementById("msg-stack");
  var scrollEl = document.getElementById("msg-thread-scroll");
  var sendBtn = document.getElementById("msg-send");

  if (!form || !input || !stack || !scrollEl) return;

  function scrollToBottom() {
    scrollEl.scrollTop = scrollEl.scrollHeight;
  }

  function autosize() {
    input.style.height = "auto";
    var h = Math.min(input.scrollHeight, 120);
    input.style.height = h + "px";
  }

  input.addEventListener("input", autosize);
  autosize();

  function setSendDisabled() {
    if (sendBtn) sendBtn.disabled = !input.value.trim();
  }
  input.addEventListener("input", setSendDisabled);
  setSendDisabled();

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    var text = input.value.trim();
    if (!text) return;

    var row = document.createElement("div");
    row.className = "msg-row msg-row--out";
    row.setAttribute("role", "article");

    var bubble = document.createElement("div");
    bubble.className = "msg-bubble msg-bubble--out";
    bubble.textContent = text;

    row.appendChild(bubble);
    stack.appendChild(row);

    input.value = "";
    autosize();
    setSendDisabled();
    input.focus();
    scrollToBottom();
  });

  scrollToBottom();
})();
