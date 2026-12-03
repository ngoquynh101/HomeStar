(function () {
  // 1. Xử lý menu mobile
  const navToggle = document.querySelector(".nav-toggle");
  const siteNav = document.querySelector(".site-nav");

  if (navToggle && siteNav) {
    navToggle.addEventListener("click", () => {
      siteNav.classList.toggle("open");
    });
  }

  // 2. Xử lý trạng thái đăng nhập và đổi link Tài khoản
  document.addEventListener("DOMContentLoaded", () => {
    const CURRENT_KEY = "homestar_current_user";
    const userString = localStorage.getItem(CURRENT_KEY);

    if (userString) {
      // Đã đăng nhập
      document.body.classList.add("logged-in");

      // Lấy thông tin user để biết role
      const currentUser = JSON.parse(userString);
      const accountLinks = document.querySelectorAll('.account-link');

      const isInPagesFolder = window.location.pathname.includes('/pages/');

      accountLinks.forEach(link => {
        if (currentUser.role === 'landlord') {
          link.href = isInPagesFolder ? 'account_landlord.html' : 'pages/account_landlord.html';
        } else if (currentUser.role === 'tenant') {
          link.href = isInPagesFolder ? 'account_tenant.html' : 'pages/account_tenant.html';
        }
      });

    } else {
      // Chưa đăng nhập
      document.body.classList.remove("logged-in");
    }
  });
})();