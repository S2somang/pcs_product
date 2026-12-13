const $ = (id) => document.getElementById(id);
let tab = "전체";
const esc = (s) =>
  String(s).replace(
    /[&<>"']/g,
    (c) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[
        c
      ],
  );
function modes() {
  let old = $("mode").value;
  let list = [
    ...new Set(
      DATA.filter((r) => tab === "전체" || r[0] === tab).flatMap((r) =>
        r[4].length ? r[4].map((p) => p[1]) : ["미확인"],
      ),
    ),
  ].sort();
  $("mode").innerHTML =
    '<option value="">모든 작동 방식</option>' +
    list.map((m) => `<option>${esc(m)}</option>`).join("");
  if (list.includes(old)) $("mode").value = old;
}
function render() {
  let q = $("q").value.trim().toLowerCase(),
    m = $("mode").value;
  let rows = DATA.filter(
    (r) =>
      (tab === "전체" || r[0] === tab) &&
      (!m || (r[4].length ? r[4].some((p) => p[1] === m) : m === "미확인")) &&
      JSON.stringify(r).toLowerCase().includes(q),
  );
  $("count").textContent =
    `업체 ${rows.length}개 · 제품 정보는 현장 적용 여부 미확인`;
  $("cards").innerHTML =
    rows
      .map(
        ([cat, alias, name, url, products]) =>
          `<article><span class="tag">${esc(cat)}</span><h2>${esc(alias)}</h2><div>${esc(name)}</div>${url ? `<a href="${esc(url)}" target="_blank" rel="noopener">제조사 제품소개 / 홈페이지 ↗</a>` : ""}${
            products.length
              ? products
                  .filter((p) => !m || p[1] === m)
                  .map(
                    ([model, mode, desc]) =>
                      `<div class="product"><h3>${esc(model)}</h3><span class="tag">${esc(mode)}</span><p>${esc(desc)}</p>${cat === "SCRUBBER" && FLOW[mode] ? `<div class="diagram">${FLOW[mode].map((x) => `<span>${esc(x)}</span>`).join(" → ")}</div>` : ""}<a target="_blank" rel="noopener" href="https://www.google.com/search?tbm=isch&q=${encodeURIComponent(name + " " + model + " " + cat)}">제품 사진 검색 ↗</a><div class="note">참고 제품군 · 사진 및 세부 사양 대조 필요</div></div>`,
                  )
                  .join("")
              : '<p class="tag pending">세부 모델 및 방식 미확인</p>'
          }<div class="note">${esc(INTRO[cat])}</div></article>`,
      )
      .join("") || "<article>검색 결과가 없습니다.</article>";
}
$("tabs").innerHTML = ["전체", ...Object.keys(INTRO)]
  .map((t) => `<button data-tab="${t}">${t}</button>`)
  .join("");
$("tabs").onclick = (e) => {
  if (e.target.dataset.tab) {
    tab = e.target.dataset.tab;
    activate();
    modes();
    render();
  }
};
function activate() {
  document
    .querySelectorAll("nav button")
    .forEach((b) => b.classList.toggle("active", b.dataset.tab === tab));
}
$("intro").innerHTML =
  Object.entries(INTRO)
    .map(([k, v]) => `<p><b>${k}</b> — ${v}</p>`)
    .join("") +
  "<p>위 내용은 일반적인 참고사항이며 실제 안전 점검은 현장 승인 절차와 제조사 매뉴얼을 따르세요.</p>";
$("q").oninput = render;
$("mode").onchange = render;
activate();
modes();
render();
