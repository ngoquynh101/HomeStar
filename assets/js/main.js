(function () {
  const navToggle = document.querySelector(".nav-toggle");
  const siteNav = document.querySelector(".site-nav"); //chon phan tu bang class

  if (navToggle && siteNav) {
    navToggle.addEventListener("click", () => {
      siteNav.classList.toggle("open");
    });
  }

  const CURRENT_KEY = "homestar_current_user";
  document.body.classList.toggle(
    "logged-in",
    localStorage.getItem(CURRENT_KEY) !== null
  );
})();

