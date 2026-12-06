
// Lấy nút cuộn về đầu trang
const backToTop = document.querySelector(".back-to-top");

// Kiểm tra vị trí cuộn trang
window.addEventListener("scroll", function () {
    if (window.scrollY > 300) {
        backToTop.classList.add("show");
    } else {
        backToTop.classList.remove("show");
    }
});
