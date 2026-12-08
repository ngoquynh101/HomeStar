// Lấy nút cuộn về đầu trang
const backToTop = document.querySelector(".back-to-top");

// Kiểm tra vị trí cuộn trang
if (backToTop) {
  window.addEventListener("scroll", function () {
    if (window.scrollY > 300) {
      backToTop.classList.add("show");
    } else {
      backToTop.classList.remove("show");
    }
  });
}

(function () {

  function initializeMain() {

    // 1. Xử lý menu mobile
    const navToggle = document.querySelector(".nav-toggle");
    const siteNav = document.querySelector(".site-nav");

    if (navToggle && siteNav) {
      navToggle.addEventListener("click", () => {
        siteNav.classList.toggle("open");
      });
    }

    // 2. Xử lý trạng thái đăng nhập và đổi link Tài khoản
    const CURRENT_KEY = "homestar_current_user";
    let currentUser = null;

    try {
      const userString = localStorage.getItem(CURRENT_KEY);
      currentUser = userString ? JSON.parse(userString) : null;
    } catch (error) {
      localStorage.removeItem(CURRENT_KEY);
    }

    // ⚡ THÊM DÒNG NÀY: Kiểm tra xem có đang ở trang login/register không
    const isAuthPage = window.location.pathname.includes("login.html") ||
      window.location.pathname.includes("register.html");

    // ⚡ SỬA DÒNG NÀY: Chỉ hiển thị trạng thái đăng nhập nếu CÓ user VÀ KHÔNG PHẢI trang login/register
    if (currentUser && !isAuthPage) {
      // Đã đăng nhập
      document.body.classList.add("logged-in");

      // Lấy thông tin user để biết role
      const accountLinks = document.querySelectorAll(".account-link");

      const isInPagesFolder = window.location.pathname.includes("/pages/");

      accountLinks.forEach(link => {
        if (currentUser.role === "landlord") {
          link.href = isInPagesFolder
            ? "account_landlord.html"
            : "pages/account_landlord.html";

        } else if (currentUser.role === "tenant") {
          link.href = isInPagesFolder
            ? "account_tenant.html"
            : "pages/account_tenant.html";
        }
      });

    } else {
      // Chưa đăng nhập HOẶC đang ở trang login/register
      document.body.classList.remove("logged-in");
    }

    // 3. Tự động gạch chân menu của trang hiện tại
    function normalizePath(path) {
      path = path.replace(/\/+$/, "");

      if (path === "") {
        return "/index.html";
      }

      if (!path.includes(".")) {
        return path + "/index.html";
      }

      return path;
    }

    const currentPath = normalizePath(window.location.pathname);

    document.querySelectorAll(".site-nav a[href]").forEach(link => {

      // Xóa active cũ
      link.classList.remove("active");

      // Không xét nút Đăng nhập, Đăng ký
      if (link.classList.contains("btn")) {
        return;
      }

      const href = link.getAttribute("href");

      if (!href || href.startsWith("#")) {
        return;
      }

      const linkPath = normalizePath(
        new URL(href, window.location.href).pathname
      );

      if (linkPath === currentPath) {
        link.classList.add("active");
      }
    });

  }

  // Đảm bảo JS chạy dù đặt trong head hay cuối body
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initializeMain);
  } else {
    initializeMain();
  }

})();