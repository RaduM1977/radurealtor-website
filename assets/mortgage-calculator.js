/* Mortgage calculator for /mortgage-calculator.
   Optional link parameters: ?price=350000&down=20&rate=7.21&term=30&tax=7000&hoa=300&ins=100 (tax is per year). */
(function () {
  var root = document.getElementById("mortgage-calculator");
  if (!root) return;
  function $(id) { return document.getElementById(id); }
  var price = $("mc-price"), priceR = $("mc-price-r"), down = $("mc-down"), downR = $("mc-down-r"),
      rate = $("mc-rate"), rateR = $("mc-rate-r"), tax = $("mc-tax"), hoa = $("mc-hoa"), ins = $("mc-ins"),
      termBtns = Array.prototype.slice.call(root.querySelectorAll(".mc-seg button"));
  var term = 30, taxEdited = false;

  function num(el, d) { var v = parseFloat(el.value); return isNaN(v) ? d : v; }
  function clamp(v, lo, hi) { return Math.min(hi, Math.max(lo, v)); }
  function fmt(n) { return "$" + Math.round(n).toLocaleString("en-US"); }
  function pmiRate(d) { return d >= 20 ? 0 : d >= 15 ? 0.0055 : d >= 10 ? 0.0075 : d >= 5 ? 0.0095 : 0.0115; }
  function setTerm(y) {
    term = [15, 20, 30].indexOf(y) >= 0 ? y : 30;
    termBtns.forEach(function (b) { b.setAttribute("aria-pressed", String(+b.getAttribute("data-term") === term)); });
  }

  function calc() {
    var P = clamp(num(price, 350000), 0, 1e8);
    var D = clamp(num(down, 20), 0, 100);
    var R = clamp(num(rate, 7), 0, 30);
    if (!taxEdited) tax.value = Math.round(P * 0.02 / 10) * 10;
    var T = Math.max(0, num(tax, 0)) / 12, H = Math.max(0, num(hoa, 0)), I = Math.max(0, num(ins, 0));
    var downAmt = P * D / 100, loan = P - downAmt, r = R / 100 / 12, n = term * 12, pi = 0;
    if (loan > 0) pi = r > 0 ? loan * r * Math.pow(1 + r, n) / (Math.pow(1 + r, n) - 1) : loan / n;
    var pr = pmiRate(D), pmi = loan > 0 && pr > 0 ? loan * pr / 12 : 0;

    $("mc-total").textContent = fmt(pi + pmi + T + H + I);
    $("mc-pi").textContent = fmt(pi);
    $("mc-pmi").textContent = fmt(pmi);
    $("mc-pmi-row").style.display = pmi > 0 ? "" : "none";
    $("mc-taxm").textContent = fmt(T);
    $("mc-hoam").textContent = fmt(H);
    $("mc-hoa-row").style.display = H > 0 ? "" : "none";
    $("mc-insm").textContent = fmt(I);
    $("mc-down-d").textContent = "(" + fmt(downAmt) + ")";
    $("mc-loan").textContent = "Loan " + fmt(loan) + " · " + term + "-year fixed at " + R + "% · total interest over " + term + " years about " + fmt(Math.max(0, pi * n - loan));
    var note = $("mc-pmi-note");
    if (pmi > 0) {
      note.innerHTML = "<strong>PMI estimate: " + fmt(pmi) + "/month</strong> (" + (pr * 100).toFixed(2) +
        "% of the loan per year), because the down payment is under 20%. You can ask to cancel it at 80% of the home's original value, and it ends automatically at 78%.";
      note.classList.add("show");
    } else { note.classList.remove("show"); note.textContent = ""; }
    [priceR, downR, rateR].forEach(function (s) {
      var pct = (parseFloat(s.value) - parseFloat(s.min)) / (parseFloat(s.max) - parseFloat(s.min)) * 100;
      s.style.setProperty("--fill", clamp(pct, 0, 100) + "%");
    });
  }

  function pair(input, range) {
    range.addEventListener("input", function () { input.value = range.value; calc(); });
    input.addEventListener("input", function () { range.value = input.value; calc(); });
  }
  pair(price, priceR); pair(down, downR); pair(rate, rateR);
  tax.addEventListener("input", function () { taxEdited = true; calc(); });
  [hoa, ins].forEach(function (el) { el.addEventListener("input", calc); });
  termBtns.forEach(function (b) { b.addEventListener("click", function () { setTerm(+b.getAttribute("data-term")); calc(); }); });

  try {
    var q = new URLSearchParams(location.search), map = { price: price, down: down, rate: rate, tax: tax, hoa: hoa, ins: ins };
    Object.keys(map).forEach(function (k) {
      var v = q.get(k);
      if (v !== null && v !== "" && !isNaN(parseFloat(v))) { map[k].value = parseFloat(v); if (k === "tax") taxEdited = true; }
    });
    if (q.get("term")) setTerm(parseInt(q.get("term"), 10));
    priceR.value = price.value; downR.value = down.value; rateR.value = rate.value;
  } catch (e) {}
  calc();
})();
