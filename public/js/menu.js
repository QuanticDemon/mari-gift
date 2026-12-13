class NavMenu extends HTMLElement{
  connectedCallback() {
    const links = [
      { href: "./Home.html", text: "Home"},
      { href: "./Relax.html", text: "Relax" },
      { href: "./Settings.html", text: "Settings" }
    ];
    
    const actualPage = location.pathname.split("/").pop() || "Home.html";

    this.innerHTML = `
      <nav class="font-nerd h-full w-full flex flex-col items-center justify-center border-b border-b-slate-700  bg-slate-950">
        <a href="../index.html" class="font-bold  text-white md:text-[20px] text-[8px] mb-10">MariSpace</a>
        <ul class="flex flex-col gap-0">
          ${links.map((l) => {
            const active = l.href.endsWith(actualPage);
            return `<li><a href="${l.href}" class="${active ? "font-semibold text-slate-500 md:text-[18px] text-[8px] md:hover:text-[19px] hover:text-[7px] transition-all duration-150" : "text-slate-300 hover:text-white md:text-[18px] md:hover:text-[19px] text-[7px] hover:text-[8px] transition-all duration-150"}">${l.text}</a></li>`;
            }).join("")}
        </ul>
      </nav>
    `
  }
}

customElements.define("nav-menu", NavMenu);